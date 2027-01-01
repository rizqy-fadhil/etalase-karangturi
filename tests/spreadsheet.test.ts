import { beforeEach, describe, expect, it } from 'vitest';
import { bacaCsv, tulisCsv } from '../src/lib/csv';
import { pratinjauImpor, simpanImpor } from '../src/lib/data/impor';
import type { Admin } from '../src/lib/data/sesi';
import { bacaUsaha, semuaUsaha, tambahUsaha, ubahStatus } from '../src/lib/data/usaha';
import { bacaSelJam, tulisSelJam } from '../src/lib/usaha/jam';
import { bacaSpreadsheet, eksporCsv, KOLOM_CSV, templatCsv, type UsahaImpor } from '../src/lib/usaha/spreadsheet';
import type { IsiUsaha } from '../src/lib/usaha/tipe';
import { periksaIsi } from '../src/lib/usaha/validasi';
import { dbUji, idFoto, isiFoto, WAKTU } from './bantuan/db';
import { isian } from './bantuan/isian';

const A: Admin = { id: 'a1', identitas: 'satu@contoh.id', nama: 'Satu' };
const baca = (teks: string): UsahaImpor[] => {
  const hasil = bacaSpreadsheet(teks);
  if ('galat' in hasil) throw new Error(hasil.galat);
  return hasil.usaha;
};

describe('CSV', () => {
  it('bolak-balik tanpa kehilangan kutip, koma, dan baris baru', () => {
    const isi = [['a', 'b "c", d'], ['baris\ndua', '']];
    expect(bacaCsv(tulisCsv(isi))).toEqual(isi);
  });
  it('membaca titik koma dari Excel berbahasa Indonesia', () => {
    expect(bacaCsv('a;b\r\n1,5;2')).toEqual([['a', 'b'], ['1,5', '2']]);
  });
  it('mengamankan sel yang diawali tanda rumus', () => {
    for (const rumus of ['=1+1', '+62', '-1', '@SUM(A1)']) expect(tulisCsv([[rumus]])).toContain(`'${rumus}`);
  });
});

describe('jam buka dalam satu sel', () => {
  const kerja = [null, ...Array(5).fill(['08:00', '17:00']), ['08:00', '12:00']];
  it('bolak-balik dengan bentuk yang sama', () => {
    const teks = tulisSelJam(kerja);
    expect(teks).toBe('Senin sampai Jumat 08.00-17.00; Sabtu 08.00-12.00');
    expect(bacaSelJam(teks)).toEqual(kerja);
    const penuh = Array(7).fill(['00:00', '00:00']);
    expect(bacaSelJam(tulisSelJam(penuh))).toEqual(penuh);
  });
  it('menerima cara tulis umum dan menolak yang tidak jelas', () => {
    expect(bacaSelJam('8.00 - 17:00')).toEqual(Array(7).fill(['08:00', '17:00']));
    expect(bacaSelJam('Sabtu dan Minggu 7.00-9.00')).toEqual([['07:00', '09:00'], null, null, null, null, null, ['07:00', '09:00']]);
    expect(bacaSelJam('')).toBeNull();
    expect(bacaSelJam('pagi sampai habis')).toBeUndefined();
  });
});

describe('impor (T-17)', () => {
  let db: D1Database;
  let isi: IsiUsaha;
  let id: string;

  beforeEach(async () => {
    db = dbUji();
    await isiFoto(db, idFoto(1));
    await isiFoto(db, idFoto(2), 'produk');
    const hasil = periksaIsi(
      isian({
        foto: [idFoto(1)],
        deskripsi: '=HYPERLINK("http://jahat")',
        jamBuka: [null, ...Array(6).fill(['05:30', '11:00'])],
        metodeBayar: ['Tunai', 'QRIS'],
        produk: [{ nama: 'Nasi krawu', harga: 15000, fotoId: idFoto(2) }, { nama: 'Es', harga: null, satuan: 'gelas' }],
      }),
    );
    if (!hasil.sah) throw new Error(JSON.stringify(hasil.galat));
    isi = hasil.isi;
    id = await tambahUsaha(db, A, isi, { persetujuanPada: WAKTU, catatanAdmin: 'Hubungi sore' });
  });

  it('hasil ekspor dapat diimpor lagi tanpa kehilangan data', async () => {
    const csv = eksporCsv(await semuaUsaha(db));
    expect((await pratinjauImpor(db, baca(csv)))[0]).toMatchObject({ jenis: 'sama', beda: [] });

    const kosong = dbUji();
    await simpanImpor(kosong, A, baca(csv)[0]);
    const [pulih] = await semuaUsaha(kosong);
    expect(pulih).toMatchObject({ slug: 'krawu-pojok', persetujuanPada: WAKTU, catatanAdmin: 'Hubungi sore', status: 'disembunyikan' });
    expect(pulih.isi).toEqual({ ...isi, foto: [], produk: isi.produk.map((p) => ({ ...p, fotoId: null })) });
    expect(await ubahStatus(kosong, A, pulih.id, 'tayang')).toBe('tanpa-foto');
  });

  it('mengubah harga tanpa menghilangkan foto', async () => {
    const csv = eksporCsv(await semuaUsaha(db)).replace('Rp15.000', '16000');
    const [usaha] = baca(csv);
    expect((await pratinjauImpor(db, [usaha]))[0]).toMatchObject({ jenis: 'berubah', beda: [{ judul: 'Harga Nasi krawu' }] });
    await simpanImpor(db, A, usaha);
    const baru = (await bacaUsaha(db, id))!;
    expect(baru.isi.foto).toEqual([idFoto(1)]);
    expect(baru.isi.produk[0]).toMatchObject({ harga: 16000, fotoId: idFoto(2) });
    expect(baru.status).toBe('tayang');
  });

  it('melaporkan baris baru, ganda, dan salah sebelum disimpan', async () => {
    const baris = (ubah: Partial<Record<(typeof KOLOM_CSV)[number], string>>) => {
      const dasar: Record<string, string> = {
        'Nama usaha': 'Usaha Baru', 'Nama pemilik': 'P', Kategori: 'jasa', Alamat: 'RT 01', WhatsApp: '80000000555',
        Persetujuan: 'Ya', Produk: 'Jahit', Harga: '20.000', ...ubah,
      };
      return KOLOM_CSV.map((kolom) => dasar[kolom] ?? '');
    };
    const csv = tulisCsv([
      [...KOLOM_CSV],
      baris({}),
      baris({}),
      baris({ 'Nama usaha': 'Krawu Pojok', WhatsApp: '08000000001' }),
      baris({ 'Nama usaha': 'Tanpa Izin', Persetujuan: '' }),
      baris({ 'Nama usaha': 'Salah Isi', WhatsApp: '12', Harga: 'murah', 'Jam buka': 'pagi' }),
    ]);
    const hasil = await pratinjauImpor(db, baca(csv));
    expect(hasil.map((h) => [h.baris, h.jenis])).toEqual([
      [2, 'baru'], [3, 'ganda'], [4, 'ganda'], [5, 'salah'], [6, 'salah'],
    ]);
    expect(hasil[4].pesan.join(' ')).toMatch(/WhatsApp.*Produk 1: Isi harga/s);
    expect(hasil[4].pesan.join(' ')).toMatch(/jam buka/);
    expect(await semuaUsaha(db)).toHaveLength(1);
  });

  it('templat melewati baris contoh, dan kolom yang hilang disebutkan', () => {
    expect(baca(templatCsv())).toEqual([]);
    expect(bacaSpreadsheet('Nama usaha,Alamat\nA,B')).toEqual({ galat: expect.stringContaining('WhatsApp') });
  });
});
