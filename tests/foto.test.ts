import { describe, expect, it } from 'vitest';
import { ambilFoto, fotoDikenal, simpanFoto } from '../src/lib/data/foto';
import { periksaFoto } from '../src/lib/foto';
import { dbUji, idFoto, isiFoto, WAKTU } from './bantuan/db';

const jpeg = (penanda = 0xe0, ukuran = 64) => {
  const isi = new Uint8Array(ukuran);
  isi.set([0xff, 0xd8, 0xff, penanda, 0, 16]);
  isi.set([0xff, 0xda], 20);
  return isi;
};
const webp = (potongan: string) => {
  const isi = new Uint8Array(40);
  isi.set(new TextEncoder().encode('RIFF'));
  isi.set(new TextEncoder().encode('WEBP'), 8);
  isi.set(new TextEncoder().encode(potongan), 12);
  isi[16] = 4;
  return isi;
};

describe('periksaFoto', () => {
  it('mengenali JPEG dan WebP dari isinya', () => {
    expect(periksaFoto(jpeg(), 1000)).toEqual({ sah: true, jenis: 'image/jpeg' });
    expect(periksaFoto(webp('VP8 '), 1000)).toEqual({ sah: true, jenis: 'image/webp' });
  });
  it('menerima tepat di batas dan menolak satu byte di atasnya', () => {
    expect(periksaFoto(jpeg(0xe0, 100), 100).sah).toBe(true);
    expect(periksaFoto(jpeg(0xe0, 101), 100).sah).toBe(false);
  });
  it('menolak foto yang masih memuat metadata lokasi', () => {
    expect(periksaFoto(jpeg(0xe1), 1000).sah).toBe(false);
    expect(periksaFoto(webp('EXIF'), 1000).sah).toBe(false);
  });
  it('menolak HTML, SVG, dan berkas kosong', () => {
    for (const isi of ['<script>', '<svg onload=alert(1)>', '']) {
      expect(periksaFoto(new TextEncoder().encode(isi), 1000).sah).toBe(false);
    }
  });
});

describe('penyimpanan foto', () => {
  it('menutup foto usaha yang disembunyikan, dan membuka foto draf lewat ID acaknya', async () => {
    const db = dbUji();
    const id = await isiFoto(db, idFoto(1));
    expect(await ambilFoto(db, id, 'kecil', false)).toMatchObject({ isi: 'BBBB', umum: 0 });

    await db.prepare(`INSERT INTO usaha (id, slug, nama, kategori, alamat, whatsapp, nama_pemilik, persetujuan_pada, status, dibuat_pada, diubah_pada)
      VALUES ('u', 'u', 'U', 'Jasa', 'RT 1', '628000000001', 'P', ?, 'tayang', ?, ?)`).bind(WAKTU, WAKTU, WAKTU).run();
    await db.prepare("INSERT INTO usaha_foto VALUES ('u', ?, 0)").bind(id).run();
    expect(await ambilFoto(db, id, 'besar', false)).toMatchObject({ isi: 'AAAA', umum: 1 });

    await db.prepare("UPDATE usaha SET status = 'disembunyikan'").run();
    expect(await ambilFoto(db, id, 'besar', false)).toBeNull();
    expect(await ambilFoto(db, id, 'besar', true)).toMatchObject({ umum: 0 });
  });

  it('membersihkan foto lama yang tidak dipakai saja', async () => {
    const db = dbUji();
    const lama = await isiFoto(db, idFoto(1));
    await db.prepare("UPDATE foto SET dibuat_pada = '2026-01-01T00:00:00.000Z'").run();
    const baru = await isiFoto(db, idFoto(2));
    const id = await simpanFoto(db, { jenis: 'image/jpeg', untuk: 'usaha', besar: 'AAAA', kecil: 'AAAA' });
    const { results } = await db.prepare('SELECT id FROM foto').all<{ id: string }>();
    expect(results.map((f) => f.id).sort()).toEqual([baru, id].sort());
    expect(results.map((f) => f.id)).not.toContain(lama);
  });

  it('menolak ID foto yang tidak ada dan foto produk sebagai foto usaha', async () => {
    const db = dbUji();
    await isiFoto(db, idFoto(1));
    await isiFoto(db, idFoto(2), 'produk');
    expect(await fotoDikenal(db, [idFoto(1)], [idFoto(2)])).toBe(true);
    expect(await fotoDikenal(db, [idFoto(2)], [])).toBe(false);
    expect(await fotoDikenal(db, [idFoto(3)], [])).toBe(false);
  });
});
