import { tulisIdentitas } from '../identitas';
import type { IsiUsaha } from '../usaha/tipe';
import type { Admin } from './sesi';
import { kini, type Db } from './umum';

export const TINDAKAN = {
  tambah: 'Menambahkan usaha',
  ubah: 'Mengubah data',
  sembunyikan: 'Menyembunyikan usaha',
  tayangkan: 'Menayangkan usaha',
  setujui_pendaftaran: 'Menyetujui pendaftaran',
  setujui_perubahan: 'Menyetujui perubahan',
  minta_perbaikan: 'Meminta perbaikan',
  tolak: 'Menolak pengajuan',
  // Dua tindakan ini hanya ada di catatan lama.
  buat_tautan: 'Membuat tautan khusus baru',
  cabut_tautan: 'Mencabut tautan khusus',
  tambah_admin: 'Menambahkan admin',
  keluarkan_admin: 'Mengeluarkan admin',
  hubungkan_akun: 'Menghubungkan akun pemilik',
  lepas_akun: 'Melepas akun pemilik',
  sandi_baru: 'Membuatkan kata sandi baru',
  impor: 'Mengimpor data',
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
