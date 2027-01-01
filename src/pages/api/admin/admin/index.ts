import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { tambahAdmin } from '../../../../lib/data/admin';
import { Bentrok } from '../../../../lib/data/umum';
import { bacaEmail, bacaJson, isianSalah, objek, teksIsian } from '../../../../lib/http';
import { CONTOH_PENGGUNA, rapikanIdentitas } from '../../../../lib/identitas';
import { BENTUK_KUNCI } from '../../../../lib/sandi';

/** Menambah admin dengan nama pengguna dan kata sandi sementara, atau dengan akun Google. */
export const POST: APIRoute = async ({ locals, request }) => {
  const data = objek(await bacaJson(request));
  const nama = teksIsian(data.nama, 60);
  const google = 'email' in data;
  const kolom: Record<string, string> = {};
  if (!nama) kolom.nama = 'Isi nama pengurus.';
  const identitas = google ? bacaEmail(data.email) : rapikanIdentitas(String(data.identitas ?? ''));
  const kunci = String(data.kunci ?? '');
  const isian = google ? 'email' : 'identitas';
  if (google && !identitas) kolom.email = 'Isi email akun Google yang lengkap.';
  if (!google && !CONTOH_PENGGUNA.test(identitas ?? '')) {
    kolom.identitas = 'Pakai 3 sampai 30 huruf kecil atau angka, diawali huruf, tanpa spasi.';
  }
  if (!nama || !identitas || Object.keys(kolom).length) return isianSalah(kolom);
  if (!google && !BENTUK_KUNCI.test(kunci)) return isianSalah({ identitas: 'Kata sandi belum terbentuk. Muat ulang halaman.' });
  try {
    await tambahAdmin(env.DB, locals.admin!, { nama, identitas, ...(!google && { kunci }) });
  } catch (sebab) {
    if (sebab instanceof Bentrok) return isianSalah({ [isian]: 'Sudah dipakai admin lain.' });
    throw sebab;
  }
  return Response.json({ nama, identitas }, { status: 201 });
};
