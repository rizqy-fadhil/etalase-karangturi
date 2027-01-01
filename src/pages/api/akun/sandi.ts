import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { pasangSesi } from '../../../lib/cookie';
import { bolehKirim } from '../../../lib/data/batas';
import { gantiSandi } from '../../../lib/data/sandi';
import { tujuanAman } from '../../../lib/google';
import { bacaJson, belumMasuk, galat, isianSalah, objek } from '../../../lib/http';
import { BENTUK_KUNCI } from '../../../lib/sandi';

/** Mengganti kata sandi sendiri. HP lain yang masih masuk langsung dikeluarkan. */
export const POST: APIRoute = async ({ cookies, locals, request, url }) => {
  const { pengguna, wajibGanti } = locals;
  if (!pengguna) return belumMasuk();
  const data = objek(await bacaJson(request));
  const baru = String(data.kunci ?? '');
  const lama = typeof data.kunciLama === 'string' ? data.kunciLama : null;
  if (!BENTUK_KUNCI.test(baru)) return isianSalah({ sandi: 'Isi kata sandi baru.' });
  if (!(await bolehKirim(env.DB, 'sandi', pengguna.identitas))) {
    return galat('TERLALU_SERING', 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.');
  }
  const token = await gantiSandi(env.DB, pengguna.id, lama, baru);
  if (!token) {
    return isianSalah(
      wajibGanti || lama === baru
        ? { sandi: 'Pakai kata sandi yang berbeda dari sebelumnya.' }
        : { sandiLama: 'Kata sandi sekarang belum cocok.' },
    );
  }
  pasangSesi(cookies, url, token);
  return Response.json({ ke: tujuanAman(String(data.ke ?? ''), url.origin) });
};
