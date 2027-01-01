import { tulisIdentitas } from '../identitas';
import type { IsiUsaha } from '../usaha/tipe';
import type { Admin } from './sesi';
import { kini, type Db } from './umum';

/** Lanjutan dari nama pengurus, misalnya "Admin Satu menyetujui pendaftaran Krawu Pojok". */
export const TINDAKAN = {
  tambah: 'menambahkan',
  ubah: 'mengubah data',
  sembunyikan: 'menyembunyikan',
  tayangkan: 'menayangkan',
  setujui_pendaftaran: 'menyetujui pendaftaran',
  setujui_perubahan: 'menyetujui perubahan',
  minta_perbaikan: 'meminta perbaikan',
  tolak: 'menolak pengajuan',
  // Dua tindakan ini hanya ada di catatan lama.
  buat_tautan: 'membuat tautan khusus baru untuk',
  cabut_tautan: 'mencabut tautan khusus',
  tambah_admin: 'membuat akun admin',
  keluarkan_admin: 'mengeluarkan admin',
  hubungkan_akun: 'menghubungkan akun pemilik',
  lepas_akun: 'melepas akun pemilik',
  sandi_baru: 'membuat kata sandi baru untuk',
  impor: 'mengimpor data',
} as const;
export type Tindakan = keyof typeof TINDAKAN;

interface Catatan {
  tindakan: Tindakan;
  judul: string;
  usahaId?: string | null;
  /** Isi usaha, atau { teks } untuk tindakan tanpa isi usaha. */
  sebelum?: IsiUsaha | { teks: string } | null;
  sesudah?: IsiUsaha | { teks: string } | null;
}

export const catat = (db: Db, admin: Admin, catatan: Catatan) =>
  db
    .prepare(
      `INSERT INTO riwayat (pelaku, tindakan, usaha_id, judul, sebelum, sesudah, waktu)
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      `${admin.nama} (${tulisIdentitas(admin.identitas)})`,
      catatan.tindakan,
      catatan.usahaId ?? null,
      catatan.judul,
      catatan.sebelum ? JSON.stringify(catatan.sebelum) : null,
      catatan.sesudah ? JSON.stringify(catatan.sesudah) : null,
      kini(),
    );

export interface BarisRiwayat {
  id: number;
  pelaku: string;
  tindakan: Tindakan;
  judul: string;
  usahaId: string | null;
  sebelum: IsiUsaha | { teks: string } | null;
  sesudah: IsiUsaha | { teks: string } | null;
  waktu: string;
}

export const PER_HALAMAN = 20;

/** Riwayat terbaru lebih dulu. `sebelumId` dipakai untuk membuka catatan yang lebih lama. */
export async function bacaRiwayat(db: Db, saring: { usahaId?: string; sebelumId?: number } = {}) {
  const { results } = await db
    .prepare(
      `SELECT id, pelaku, tindakan, judul, usaha_id AS usahaId, sebelum, sesudah, waktu FROM riwayat
      WHERE (?1 IS NULL OR usaha_id = ?1) AND (?2 IS NULL OR id < ?2) ORDER BY id DESC LIMIT ?3`,
    )
    .bind(saring.usahaId ?? null, saring.sebelumId ?? null, PER_HALAMAN + 1)
    .all<Record<string, string | number | null>>();
  const baca = (nilai: unknown) => (nilai ? JSON.parse(nilai as string) : null);
  return {
    baris: results.slice(0, PER_HALAMAN).map(
      (baris) =>
        ({ ...baris, sebelum: baca(baris.sebelum), sesudah: baca(baris.sesudah) }) as unknown as BarisRiwayat,
    ),
    masihAda: results.length > PER_HALAMAN,
  };
}

/** Memisahkan "Nama (akun)" yang tersimpan di kolom pelaku. */
export function bacaPelaku(pelaku: string) {
  const cocok = /^(.*) \((.*)\)$/.exec(pelaku);
  return cocok ? { nama: cocok[1], akun: cocok[2] } : { nama: pelaku, akun: null };
}
