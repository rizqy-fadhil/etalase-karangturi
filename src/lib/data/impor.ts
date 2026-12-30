import { bedaIsi, type Beda } from '../usaha/beda';
import type { UsahaImpor } from '../usaha/spreadsheet';
import type { IsiUsaha } from '../usaha/tipe';
import { periksaIsi } from '../usaha/validasi';
import { catat } from './riwayat';
import type { Admin } from './sesi';
import { idBaru, jalankan, kini, type Db } from './umum';
import { denganSlug, perintahTambah, perintahUbah, semuaUsaha, type UsahaLengkap } from './usaha';

export type JenisImpor = 'baru' | 'berubah' | 'sama' | 'ganda' | 'salah';
export interface HasilImpor {
  baris: number;
  nama: string;
  jenis: JenisImpor;
  /** Penjelasan untuk baris ganda dan salah. */
  pesan: string[];
  beda: Beda[];
}
type Terperiksa = HasilImpor & { isi?: IsiUsaha; lama?: UsahaLengkap };

const kunci = (isi: Pick<IsiUsaha, 'nama' | 'whatsapp'>) => `${isi.nama.toLowerCase()}|${isi.whatsapp}`;

/** Tanggal ISO dari ekspor dipakai lagi. "Ya" memakai waktu impor. Selain itu dianggap belum setuju. */
function waktuSetuju(teks: string) {
  if (/^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/.test(teks)) return teks;
  return /^(ya|y|sudah|setuju|true)$/i.test(teks) ? kini() : null;
}

function periksa(usaha: UsahaImpor, ada: UsahaLengkap[]): Terperiksa {
  const nama = String(usaha.isi.nama || '(tanpa nama)');
  const dasar = { baris: usaha.baris, nama, pesan: [], beda: [] };
  const lama = usaha.id ? ada.find((u) => u.id === usaha.id) : undefined;

  // Spreadsheet tidak memuat foto, jadi foto yang sudah ada dipertahankan menurut nama produk.
  const fotoProduk = new Map(lama?.isi.produk.map((p) => [p.nama.toLowerCase(), p.fotoId]));
  const produk = (usaha.isi.produk as Record<string, unknown>[]).map((p) => ({
    ...p,
    fotoId: fotoProduk.get(String(p.nama).toLowerCase()) ?? null,
  }));
  const hasil = periksaIsi({ ...usaha.isi, produk, foto: lama?.isi.foto ?? [] }, { tanpaFoto: true });
  if (!hasil.sah) {
    const pesan = Object.entries(hasil.galat).map(([kolom, isi]) => {
      const urutan = kolom.match(/^produk\.(\d+)/);
      return urutan ? `Produk ${Number(urutan[1]) + 1}: ${isi}` : isi;
    });
    return { ...dasar, jenis: 'salah', pesan: [...new Set(pesan)] };
  }
  const { isi } = hasil;
  if (lama) {
    const beda = bedaIsi(lama.isi, isi);
    const catatanSama = (lama.catatanAdmin ?? '') === usaha.catatanAdmin;
    return { ...dasar, jenis: beda.length || !catatanSama ? 'berubah' : 'sama', beda, isi, lama };
  }
  if (ada.some((u) => kunci(u.isi) === kunci(isi))) {
    return { ...dasar, jenis: 'ganda', pesan: ['Nama dan nomor WhatsApp ini sudah ada di website.'] };
  }
  if (!waktuSetuju(usaha.setuju)) {
    return { ...dasar, jenis: 'salah', pesan: ['Kolom Persetujuan belum berisi "Ya".'] };
  }
  return { ...dasar, jenis: 'baru', isi };
}

const ringkas = ({ baris, nama, jenis, pesan, beda }: Terperiksa): HasilImpor => ({ baris, nama, jenis, pesan, beda });

export async function pratinjauImpor(db: Db, daftar: UsahaImpor[]): Promise<HasilImpor[]> {
  const ada = await semuaUsaha(db);
  const terlihat = new Map<string, number>();
  return daftar.map((usaha) => {
    const hasil = periksa(usaha, ada);
    if (!hasil.isi) return ringkas(hasil);
    const sidik = hasil.lama ? hasil.lama.id : kunci(hasil.isi);
    const pertama = terlihat.get(sidik);
    if (pertama) {
      return { ...ringkas(hasil), jenis: 'ganda', beda: [], pesan: [`Sama dengan baris ${pertama} di berkas ini.`] };
    }
    terlihat.set(sidik, usaha.baris);
    return ringkas(hasil);
  });
}

/** Menyimpan satu usaha setelah memeriksanya ulang. Usaha tanpa foto belum ditayangkan. */
export async function simpanImpor(db: Db, admin: Admin, usaha: UsahaImpor): Promise<HasilImpor> {
  const hasil = periksa(usaha, await semuaUsaha(db));
  const { isi, lama } = hasil;
  if (!isi || hasil.jenis === 'sama') return ringkas(hasil);
  const catatanAdmin = usaha.catatanAdmin.slice(0, 500) || null;
  if (lama) {
    await jalankan(db, [
      ...perintahUbah(db, lama.id, lama.versi, isi),
      db.prepare('UPDATE usaha SET catatan_admin = ? WHERE id = ?').bind(catatanAdmin, lama.id),
      catat(db, admin, { tindakan: 'impor', usahaId: lama.id, judul: isi.nama, sebelum: lama.isi, sesudah: isi }),
    ]);
    return ringkas(hasil);
  }
  const id = idBaru();
  const nama = /^[a-z0-9-]{1,60}$/.test(usaha.slug) ? usaha.slug : isi.nama;
  await denganSlug(db, nama, (slug) =>
    jalankan(db, [
      ...perintahTambah(db, { id, slug, isi, persetujuanPada: waktuSetuju(usaha.setuju)!, catatanAdmin }),
      db.prepare("UPDATE usaha SET status = 'disembunyikan' WHERE id = ?").bind(id),
      catat(db, admin, { tindakan: 'impor', usahaId: id, judul: isi.nama, sesudah: isi }),
    ]),
  );
  return ringkas(hasil);
}
