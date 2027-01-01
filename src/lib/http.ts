import type { APIContext } from 'astro';
import { Bentrok } from './data/umum';

const STATUS = {
  ISIAN_TIDAK_SAH: 400,
  BELUM_MASUK: 401,
  TIDAK_BERHAK: 403,
  TIDAK_DITEMUKAN: 404,
  SUDAH_BERUBAH: 409,
  TERLALU_BESAR: 413,
  TERLALU_SERING: 429,
} as const;

export type KodeGalat = keyof typeof STATUS;

export const galat = (kode: KodeGalat, pesan: string, kolom?: Record<string, string>) =>
  Response.json({ galat: { kode, pesan, ...(kolom && { kolom }) } }, { status: STATUS[kode] });

/** Membaca badan JSON dengan batas ukuran. Null bila bukan JSON atau terlalu besar. */
export async function bacaJson(request: Request, batas = 256 * 1024): Promise<unknown> {
  if (!request.headers.get('content-type')?.startsWith('application/json')) return null;
  if (Number(request.headers.get('content-length') ?? 0) > batas) return null;
  try {
    const teks = await request.text();
    return teks.length > batas ? null : (JSON.parse(teks) as unknown);
  } catch {
    return null;
  }
}

export const objek = (nilai: unknown): Record<string, unknown> =>
  nilai && typeof nilai === 'object' && !Array.isArray(nilai)
    ? (nilai as Record<string, unknown>)
    : {};

/** Alamat jaringan pengirim. Di Cloudflare, header ini tidak bisa dipalsukan pengunjung. */
export const alamatPengirim = (konteks: Pick<APIContext, 'request'>) =>
  konteks.request.headers.get('cf-connecting-ip') ?? 'lokal';

export const teksIsian = (nilai: unknown, batas: number) =>
  typeof nilai === 'string' ? nilai.trim().slice(0, batas) || null : null;

export const belumMasuk = () =>
  galat('BELUM_MASUK', 'Sesi Anda berakhir. Muat ulang halaman ini, lalu masuk lagi.');

export const isianSalah = (kolom: Record<string, string>) =>
  galat('ISIAN_TIDAK_SAH', 'Periksa lagi isian yang ditandai.', kolom);

/** Mengubah Bentrok menjadi jawaban 409. Galat lain diteruskan. */
export async function aman(kerja: () => Promise<Response>) {
  try {
    return await kerja();
  } catch (sebab) {
    if (sebab instanceof Bentrok) {
      return galat('SUDAH_BERUBAH', 'Data ini baru saja diubah atau diputuskan orang lain. Muat ulang halaman.');
    }
    throw sebab;
  }
}

/** Mengembalikan email dengan huruf kecil, atau null bila bentuknya salah. */
export function bacaEmail(nilai: unknown) {
  const email = teksIsian(nilai, 254)?.toLowerCase();
  return email && /^[^\s@()<>,]+@[^\s@()<>,]+\.[a-z]{2,}$/.test(email) ? email : null;
}
