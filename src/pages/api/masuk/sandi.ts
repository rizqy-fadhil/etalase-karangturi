import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { pasangSesi } from '../../../lib/cookie';
import { bolehKirim } from '../../../lib/data/batas';
import { masukSandi } from '../../../lib/data/sandi';
import { tujuanAman } from '../../../lib/google';
import { alamatPengirim, bacaJson, galat, objek } from '../../../lib/http';
import { rapikanIdentitas } from '../../../lib/identitas';
import { BENTUK_KUNCI } from '../../../lib/sandi';

export const POST: APIRoute = async (konteks) => {
  const { cookies, request, url } = konteks;
  const data = objek(await bacaJson(request));
  const identitas = rapikanIdentitas(String(data.identitas ?? ''));
  const kunci = String(data.kunci ?? '');
  // Dibatasi per jaringan dan per akun, jadi menebak dari banyak tempat pun tetap lambat.
  const boleh =
    (await bolehKirim(env.DB, 'masuk', alamatPengirim(konteks))) &&
    (!identitas || (await bolehKirim(env.DB, 'sandi', identitas)));
  if (!boleh) return galat('TERLALU_SERING', 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.');

  const hasil = identitas && BENTUK_KUNCI.test(kunci) ? await masukSandi(env.DB, identitas, kunci) : 'salah';
  if (hasil === 'kedaluwarsa') {
    return galat('TIDAK_BERHAK', 'Kata sandi sementara ini sudah tidak berlaku. Minta yang baru ke pengurus.');
  }
  // Pesannya sengaja tidak menyebut mana yang salah.
  if (hasil === 'salah') return galat('BELUM_MASUK', 'Nama pengguna, nomor, atau kata sandi belum cocok.');
  pasangSesi(cookies, url, hasil.token);
  const ke = tujuanAman(String(data.ke ?? ''), url.origin);
  const tujuan = hasil.admin && ke === '/akun' ? '/admin' : ke;
  return Response.json({ ke: hasil.sementara ? `/akun/kata-sandi?ke=${encodeURIComponent(tujuan)}` : tujuan });
};
