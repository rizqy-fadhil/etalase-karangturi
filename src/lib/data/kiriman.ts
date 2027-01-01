import type { APIContext } from 'astro';
import { bacaJson, galat, isianSalah, objek } from '../http';
import type { IsiUsaha } from '../usaha/tipe';
import { fotoIsi, periksaIsi } from '../usaha/validasi';
import { bolehKirim } from './batas';
import { fotoDikenal } from './foto';
import type { Pengguna } from './sesi';
import type { Db } from './umum';

/** Pemeriksaan bersama untuk semua kiriman dari pemilik usaha. */
export async function terimaKiriman(
  db: Db,
  konteks: Pick<APIContext, 'locals' | 'request'>,
  pengguna: Pengguna,
  wajibSetuju: boolean,
): Promise<{ isi: IsiUsaha; versi: number } | Response> {
  const data = objek(await bacaJson(konteks.request));
  const hasil = periksaIsi(data.isi);
  const kolom = hasil.sah ? {} : hasil.galat;
  if (wajibSetuju && data.setuju !== true) kolom.setuju = 'Centang persetujuan ini dulu.';
  if (!hasil.sah || Object.keys(kolom).length) return isianSalah(kolom);
  if (!(await fotoDikenal(db, ...fotoIsi(hasil.isi)))) {
    return isianSalah({ foto: 'Ada foto yang sudah terhapus. Unggah lagi fotonya.' });
  }
  if (!konteks.locals.admin && !(await bolehKirim(db, 'pengajuan', pengguna.id))) {
    return galat('TERLALU_SERING', 'Terlalu banyak kiriman dari akun ini. Coba lagi satu jam lagi.');
  }
  return { isi: hasil.isi, versi: Number(data.versi) };
}
