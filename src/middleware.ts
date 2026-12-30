import { env } from 'cloudflare:workers';
import { defineMiddleware } from 'astro:middleware';
import { bacaSesi } from './lib/data/sesi';
import { galat } from './lib/http';
import { namaCookie } from './lib/cookie';

const KEPALA: Record<string, string> = {
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'geolocation=(), microphone=(), camera=(), payment=()',
};

const diBawah = (jalur: string, awal: string) => jalur === awal || jalur.startsWith(`${awal}/`);

export const onRequest = defineMiddleware(async (konteks, lanjut) => {
  const { cookies, locals, request, url } = konteks;
  const jalur = url.pathname;
  locals.pengguna = null;
  locals.admin = null;

  const token = cookies.get(namaCookie(url))?.value;
  const sesi = token ? await bacaSesi(env.DB, token) : null;
  if (sesi) {
    locals.pengguna = sesi.pengguna;
    locals.admin = sesi.admin;
  }

  const api = diBawah(jalur, '/api');
  const khususAdmin = diBawah(jalur, '/admin') || diBawah(jalur, '/api/admin');
  let jawaban: Response;
  if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method) && request.headers.get('origin') !== url.origin) {
    jawaban = galat('TIDAK_BERHAK', 'Permintaan dari situs lain ditolak.');
  } else if (khususAdmin && !locals.admin) {
    jawaban = !api
      ? konteks.redirect(
          locals.pengguna
            ? '/akun?pesan=bukan-admin'
            : `/masuk?ke=${encodeURIComponent(jalur + url.search)}`,
        )
      : locals.pengguna
        ? galat('TIDAK_BERHAK', 'Akun ini belum terdaftar sebagai pengurus.')
        : galat('BELUM_MASUK', 'Sesi berakhir. Masuk lagi, lalu ulangi.');
  } else {
    jawaban = await lanjut();
  }

  // Kepala respons dari redirect atau fetch tidak selalu bisa diubah, jadi disalin dulu.
  const hasil = new Response(jawaban.body, jawaban);
  for (const [nama, nilai] of Object.entries(KEPALA)) hasil.headers.set(nama, nilai);
  if (url.protocol === 'https:') hasil.headers.set('strict-transport-security', 'max-age=31536000');
  if (diBawah(jalur, '/ubah') || diBawah(jalur, '/api/ubah')) {
    // Alamat ini memuat token, jadi tidak boleh ikut terkirim ke situs lain.
    hasil.headers.set('referrer-policy', 'no-referrer');
  }
  // Website uji berisi data contoh, jadi tidak boleh muncul di Google.
  if (url.hostname.includes('-uji.')) hasil.headers.set('x-robots-tag', 'noindex');
  if (!hasil.headers.has('cache-control')) {
    const pribadi = api || token || ['/admin', '/ubah', '/akun', '/masuk'].some((a) => diBawah(jalur, a));
    hasil.headers.set('cache-control', pribadi ? 'private, no-store' : 'public, max-age=60');
  }
  return hasil;
});
