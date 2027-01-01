import { buatSlug } from '../format';
import type { Kategori, MetodeBayar } from '../konstanta';
import type { IsiUsaha, JamBuka, Produk } from '../usaha/tipe';
import { catat, type Tindakan } from './riwayat';
import type { Admin } from './sesi';
import { idBaru, jaga, jalankan, kini, type Db } from './umum';

export type StatusUsaha = 'tayang' | 'disembunyikan';

export interface UsahaLengkap {
  id: string;
  slug: string;
  status: StatusUsaha;
  versi: number;
  catatanAdmin: string | null;
  persetujuanPada: string;
  diubahPada: string;
  isi: IsiUsaha;
}

type Baris = Record<string, string | null> & { versi: number };

function keUsaha(baris: Baris, foto: string[], produk: Produk[]): UsahaLengkap {
  return {
    id: baris.id!,
    slug: baris.slug!,
    status: baris.status as StatusUsaha,
    versi: baris.versi,
    catatanAdmin: baris.catatan_admin,
    persetujuanPada: baris.persetujuan_pada!,
    diubahPada: baris.diubah_pada!,
    isi: {
      nama: baris.nama!,
      kategori: baris.kategori as Kategori,
      alamat: baris.alamat!,
      whatsapp: baris.whatsapp!,
      deskripsi: baris.deskripsi,
      jamBuka: baris.jam_buka ? (JSON.parse(baris.jam_buka) as JamBuka) : null,
      metodeBayar: JSON.parse(baris.metode_bayar!) as MetodeBayar[],
      titikMaps: baris.titik_maps,
      instagram: baris.instagram,
      tiktok: baris.tiktok,
      namaPemilik: baris.nama_pemilik!,
      foto,
      produk,
    },
  };
}

/** Data lengkap termasuk nama pemilik. Hanya untuk admin dan akun pemilik. */
export async function bacaUsaha(db: Db, id: string): Promise<UsahaLengkap | null> {
  const [usaha, foto, produk] = await db.batch([
    db.prepare('SELECT * FROM usaha WHERE id = ?').bind(id),
    db.prepare('SELECT foto_id FROM usaha_foto WHERE usaha_id = ? ORDER BY urutan').bind(id),
    db
      .prepare('SELECT nama, harga, satuan, foto_id AS fotoId FROM produk WHERE usaha_id = ? ORDER BY urutan')
      .bind(id),
  ]);
  const baris = usaha.results[0] as Baris | undefined;
  if (!baris) return null;
  return keUsaha(baris, (foto.results as { foto_id: string }[]).map((f) => f.foto_id), produk.results as Produk[]);
}

/** Semua usaha beserta isinya, untuk ekspor dan pratinjau impor. */
export async function semuaUsaha(db: Db): Promise<UsahaLengkap[]> {
  const [usaha, foto, produk] = await db.batch([
    db.prepare('SELECT * FROM usaha ORDER BY nama COLLATE NOCASE, id'),
    db.prepare('SELECT usaha_id, foto_id FROM usaha_foto ORDER BY usaha_id, urutan'),
    db.prepare('SELECT usaha_id, nama, harga, satuan, foto_id AS fotoId FROM produk ORDER BY usaha_id, urutan'),
  ]);
  const petaFoto = Map.groupBy(foto.results as { usaha_id: string; foto_id: string }[], (f) => f.usaha_id);
  const petaProduk = Map.groupBy(produk.results as (Produk & { usaha_id: string })[], (p) => p.usaha_id);
  return (usaha.results as Baris[]).map((baris) =>
    keUsaha(
      baris,
      (petaFoto.get(baris.id!) ?? []).map((f) => f.foto_id),
      (petaProduk.get(baris.id!) ?? []).map(({ nama, harga, satuan, fotoId }) => ({ nama, harga, satuan, fotoId })),
    ),
  );
}

export interface BarisUsahaAdmin {
  id: string;
  nama: string;
  kategori: Kategori;
  alamat: string;
  status: StatusUsaha;
  foto: string | null;
}

/** Data yang sebaiknya dilengkapi. Kuncinya dipakai di alamat /admin/umkm?kurang=... */
export const KURANG = {
  foto: { judul: 'Belum ada foto', syarat: 'NOT EXISTS (SELECT 1 FROM usaha_foto WHERE usaha_id = usaha.id)' },
  peta: { judul: 'Titik peta belum ada', syarat: 'titik_maps IS NULL' },
  akun: {
    judul: 'Belum terhubung akun pemilik',
    syarat: 'NOT EXISTS (SELECT 1 FROM usaha_akun WHERE usaha_id = usaha.id)',
  },
  jam: { judul: 'Jam buka kosong', syarat: 'jam_buka IS NULL' },
  deskripsi: { judul: 'Deskripsi kosong', syarat: 'deskripsi IS NULL' },
} as const;
export type Kurang = keyof typeof KURANG;

export async function daftarUsahaAdmin(db: Db, cari = '', kurang?: Kurang) {
  const { results } = await db
    .prepare(
      `SELECT id, nama, kategori, alamat, status,
        (SELECT foto_id FROM usaha_foto WHERE usaha_id = usaha.id ORDER BY urutan LIMIT 1) AS foto
      FROM usaha WHERE (instr(lower(nama), ?1) OR instr(lower(nama_pemilik), ?1) OR ?1 = '')
      ${kurang ? `AND ${KURANG[kurang].syarat}` : ''}
      ORDER BY nama COLLATE NOCASE`,
    )
    .bind(cari.trim().toLowerCase())
    .all<BarisUsahaAdmin>();
  return results;
}

const kolomIsi = (isi: IsiUsaha) => ({
  nama: isi.nama,
  kategori: isi.kategori,
  alamat: isi.alamat,
  whatsapp: isi.whatsapp,
  deskripsi: isi.deskripsi,
  jam_buka: isi.jamBuka && JSON.stringify(isi.jamBuka),
  metode_bayar: JSON.stringify(isi.metodeBayar),
  titik_maps: isi.titikMaps,
  instagram: isi.instagram,
  tiktok: isi.tiktok,
  nama_pemilik: isi.namaPemilik,
});

const isiFotoProduk = (db: Db, id: string, isi: IsiUsaha) => [
  db
    .prepare('INSERT INTO usaha_foto (usaha_id, foto_id, urutan) SELECT ?, value, key FROM json_each(?)')
    .bind(id, JSON.stringify(isi.foto)),
  db
    .prepare(
      `INSERT INTO produk (usaha_id, urutan, nama, harga, satuan, foto_id)
      SELECT ?, key, value ->> 'nama', value ->> 'harga', value ->> 'satuan', value ->> 'fotoId'
      FROM json_each(?)`,
    )
    .bind(id, JSON.stringify(isi.produk)),
];

export interface UsahaBaru {
  id: string;
  slug: string;
  isi: IsiUsaha;
  persetujuanPada: string;
  catatanAdmin?: string | null;
}

/** Perintah untuk usaha baru yang langsung tayang. */
export function perintahTambah(db: Db, usaha: UsahaBaru) {
  const waktu = kini();
  const baris = {
    id: usaha.id,
    slug: usaha.slug,
    ...kolomIsi(usaha.isi),
    persetujuan_pada: usaha.persetujuanPada,
    catatan_admin: usaha.catatanAdmin ?? null,
    status: 'tayang',
    dibuat_pada: waktu,
    diubah_pada: waktu,
  };
  const nama = Object.keys(baris);
  return [
    db
      .prepare(`INSERT INTO usaha (${nama.join(', ')}) VALUES (${nama.map(() => '?').join(', ')})`)
      .bind(...Object.values(baris)),
    ...isiFotoProduk(db, usaha.id, usaha.isi),
  ];
}

/** Perintah untuk mengganti isi usaha. Gagal bila `versi` sudah tidak cocok. */
export function perintahUbah(db: Db, id: string, versi: number, isi: IsiUsaha) {
  const baris = kolomIsi(isi);
  return [
    ...jaga(db, 'SELECT count(*) FROM usaha WHERE id = ? AND versi = ?', id, versi),
    db
      .prepare(
        `UPDATE usaha SET ${Object.keys(baris).map((kolom) => `${kolom} = ?`).join(', ')},
        versi = versi + 1, diubah_pada = ? WHERE id = ?`,
      )
      .bind(...Object.values(baris), kini(), id),
    db.prepare('DELETE FROM usaha_foto WHERE usaha_id = ?').bind(id),
    db.prepare('DELETE FROM produk WHERE usaha_id = ?').bind(id),
    ...isiFotoProduk(db, id, isi),
  ];
}

/** Mencoba lagi dengan akhiran angka bila alamat halaman sudah dipakai usaha lain. */
export async function denganSlug<T>(db: Db, nama: string, simpan: (slug: string) => Promise<T>) {
  const dasar = buatSlug(nama);
  const { results } = await db
    .prepare('SELECT slug FROM usaha WHERE substr(slug, 1, length(?1)) = ?1')
    .bind(dasar)
    .all<{ slug: string }>();
  const dipakai = new Set(results.map((baris) => baris.slug));
  for (let n = 1; ; n++) {
    const slug = n === 1 ? dasar : `${dasar}-${n}`;
    if (dipakai.has(slug)) continue;
    try {
      return await simpan(slug);
    } catch (sebab) {
      if (n > 100 || !/usaha\.slug/.test(String(sebab))) throw sebab;
      dipakai.add(slug);
    }
  }
}

export async function tambahUsaha(
  db: Db,
  admin: Admin,
  isi: IsiUsaha,
  lain: { persetujuanPada: string; catatanAdmin: string | null },
) {
  const id = idBaru();
  await denganSlug(db, isi.nama, (slug) =>
    jalankan(db, [
      ...perintahTambah(db, { id, slug, isi, ...lain }),
      catat(db, admin, { tindakan: 'tambah', usahaId: id, judul: isi.nama, sesudah: isi }),
    ]),
  );
  return id;
}

export async function ubahUsaha(
  db: Db,
  admin: Admin,
  id: string,
  versi: number,
  isi: IsiUsaha,
  catatanAdmin: string | null,
) {
  const lama = await bacaUsaha(db, id);
  if (!lama) return false;
  await jalankan(db, [
    ...perintahUbah(db, id, versi, isi),
    db.prepare('UPDATE usaha SET catatan_admin = ? WHERE id = ?').bind(catatanAdmin, id),
    catat(db, admin, { tindakan: 'ubah', usahaId: id, judul: isi.nama, sebelum: lama.isi, sesudah: isi }),
  ]);
  return true;
}

/** Usaha tanpa foto, misalnya hasil impor, belum boleh ditayangkan. */
export async function ubahStatus(
  db: Db,
  admin: Admin,
  id: string,
  status: StatusUsaha,
): Promise<'berhasil' | 'tidak-ada' | 'tanpa-foto'> {
  const usaha = await db
    .prepare('SELECT nama, EXISTS (SELECT 1 FROM usaha_foto WHERE usaha_id = usaha.id) AS berfoto FROM usaha WHERE id = ?')
    .bind(id)
    .first<{ nama: string; berfoto: number }>();
  if (!usaha) return 'tidak-ada';
  if (status === 'tayang' && !usaha.berfoto) return 'tanpa-foto';
  const tindakan: Tindakan = status === 'tayang' ? 'tayangkan' : 'sembunyikan';
  await jalankan(db, [
    ...jaga(db, 'SELECT count(*) FROM usaha WHERE id = ? AND status <> ?', id, status),
    db.prepare('UPDATE usaha SET status = ?, versi = versi + 1 WHERE id = ?').bind(status, id),
    catat(db, admin, { tindakan, usahaId: id, judul: usaha.nama }),
  ]);
  return 'berhasil';
}
