import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { pasangSesi } from '../../../lib/cookie';
import { bolehKirim } from '../../../lib/data/batas';
import { buatAkun } from '../../../lib/data/sandi';
import { Bentrok } from '../../../lib/data/umum';
import { rapikanWhatsapp } from '../../../lib/format';
import { tujuanAman } from '../../../lib/google';
import { alamatPengirim, bacaJson, galat, isianSalah, objek, teksIsian } from '../../../lib/http';
import { BENTUK_KUNCI, SANDI_MINIMAL } from '../../../lib/sandi';

/** Membuat akun warga. Identitasnya selalu nomor WhatsApp, jadi akun pengurus tidak bisa dibuat dari sini. */
export const POST: APIRoute = async (konteks) => {
  const { cookies, request, url } = konteks;
  const data = objek(await bacaJson(request));
  const nama = teksIsian(data.nama, 60);
  const identitas = rapikanWhatsapp(String(data.identitas ?? ''));
  const kunci = String(data.kunci ?? '');
  const kolom: Record<string, string> = {};
  if (!nama) kolom.nama = 'Isi nama Anda.';
  if (!identitas) kolom.identitas = 'Isi nomor WhatsApp yang aktif, misalnya 0812 3456 7890.';
  if (!BENTUK_KUNCI.test(kunci)) kolom.sandi = `Pakai minimal ${SANDI_MINIMAL} huruf atau angka.`;
  if (!nama || !identitas || kolom.sandi) return isianSalah(kolom);
  if (!(await bolehKirim(env.DB, 'akun', alamatPengirim(konteks)))) {
    return galat('TERLALU_SERING', 'Terlalu banyak akun dibuat dari jaringan ini. Coba lagi satu jam lagi.');
  }
  try {
    pasangSesi(cookies, url, await buatAkun(env.DB, { identitas, nama, kunci }));
  } catch (sebab) {
    if (sebab instanceof Bentrok) return isianSalah({ identitas: 'Nomor ini sudah punya akun. Silakan masuk.' });
    throw sebab;
  }
  return Response.json({ ke: tujuanAman(String(data.ke ?? ''), url.origin) }, { status: 201 });
};
