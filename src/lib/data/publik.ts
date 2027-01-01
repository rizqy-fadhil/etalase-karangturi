import type { Kategori, MetodeBayar } from '../konstanta';
import type { JamBuka, Produk } from '../usaha/tipe';
import type { Db } from './umum';

/**
 * Satu-satunya jalan data usaha ke halaman umum. Kolom ditulis satu per satu
 * supaya nama pemilik dan catatan admin tidak pernah ikut terbaca.
 */
export interface RingkasanUsaha {
  slug: string;
  nama: string;
  kategori: Kategori;
  alamat: string;
  jamBuka: JamBuka | null;
  foto: string | null;
  hargaMulai: number | null;
  /** Nama semua produk, untuk pencarian di HP. */
  namaProduk: string;
}

export interface ProfilUsaha extends Omit<RingkasanUsaha, 'foto' | 'hargaMulai' | 'namaProduk'> {
  whatsapp: string;
  deskripsi: string | null;
  metodeBayar: MetodeBayar[];
  titikMaps: string | null;
  instagram: string | null;
  tiktok: string | null;
  diubahPada: string;
  foto: string[];
  produk: Produk[];
}

interface BarisRingkas {
  slug: string;
  nama: string;
  kategori: Kategori;
  alamat: string;
  jam_buka: string | null;
  foto: string | null;
  harga_mulai: number | null;
  nama_produk: string | null;
}

const RINGKAS = `SELECT u.slug, u.nama, u.kategori, u.alamat, u.jam_buka,
  (SELECT foto_id FROM usaha_foto WHERE usaha_id = u.id ORDER BY urutan LIMIT 1) AS foto,
  (SELECT min(harga) FROM produk WHERE usaha_id = u.id) AS harga_mulai,
  (SELECT group_concat(nama, char(10)) FROM produk WHERE usaha_id = u.id) AS nama_produk
  FROM usaha u WHERE u.status = 'tayang'`;

const keRingkasan = (baris: BarisRingkas): RingkasanUsaha => ({
  slug: baris.slug,
  nama: baris.nama,
  kategori: baris.kategori,
  alamat: baris.alamat,
  jamBuka: baris.jam_buka ? (JSON.parse(baris.jam_buka) as JamBuka) : null,
  foto: baris.foto,
  hargaMulai: baris.harga_mulai,
  namaProduk: baris.nama_produk ?? '',
});

export async function daftarUsaha(db: Db, saring: { cari?: string; kategori?: Kategori } = {}) {
  let sql = RINGKAS;
  const nilai: unknown[] = [];
  if (saring.kategori) {
    sql += ' AND u.kategori = ?';
    nilai.push(saring.kategori);
  }
  // Setiap kata harus cocok dengan nama usaha, kategori, atau salah satu produknya.
  for (const kata of (saring.cari ?? '').split(/\s+/).filter(Boolean).slice(0, 5)) {
    // Bukan LIKE, karena D1 menolak pola LIKE yang lebih dari 50 byte.
    const cari = kata.toLowerCase();
    sql += ` AND (instr(lower(u.nama), ?) OR instr(lower(u.kategori), ?)
      OR EXISTS (SELECT 1 FROM produk WHERE usaha_id = u.id AND instr(lower(nama), ?)))`;
    nilai.push(cari, cari, cari);
  }
  const { results } = await db
    .prepare(`${sql} ORDER BY u.nama COLLATE NOCASE`)
    .bind(...nilai)
    .all<BarisRingkas>();
  return results.map(keRingkasan);
}

export async function usahaMenurutSlug(db: Db, slug: string[]) {
  const { results } = await db
    .prepare(`${RINGKAS} AND u.slug IN (SELECT value FROM json_each(?))`)
    .bind(JSON.stringify(slug.slice(0, 200)))
    .all<BarisRingkas>();
  const peta = new Map(results.map((baris) => [baris.slug, keRingkasan(baris)]));
  return slug.flatMap((s) => peta.get(s) ?? []);
}

export async function profilUsaha(db: Db, slug: string): Promise<ProfilUsaha | null> {
  const [usaha, foto, produk] = await db.batch([
    db
      .prepare(
        `SELECT slug, nama, kategori, alamat, whatsapp, deskripsi, jam_buka, metode_bayar,
          titik_maps, instagram, tiktok, diubah_pada
        FROM usaha WHERE slug = ? AND status = 'tayang'`,
      )
      .bind(slug),
    db
      .prepare(
        `SELECT foto_id FROM usaha_foto WHERE usaha_id = (SELECT id FROM usaha WHERE slug = ?)
        ORDER BY urutan`,
      )
      .bind(slug),
    db
      .prepare(
        `SELECT nama, harga, satuan, foto_id AS fotoId FROM produk
        WHERE usaha_id = (SELECT id FROM usaha WHERE slug = ?) ORDER BY urutan`,
      )
      .bind(slug),
  ]);
  const baris = usaha.results[0] as Record<string, string | null> | undefined;
  if (!baris) return null;
  return {
    slug: baris.slug!,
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
    diubahPada: baris.diubah_pada!,
    foto: (foto.results as { foto_id: string }[]).map((f) => f.foto_id),
    produk: produk.results as Produk[],
  };
}
