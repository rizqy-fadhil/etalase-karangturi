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

// Isi halaman ini sama untuk semua orang, jadi boleh disimpan di cache bersama Cloudflare.
// Sesi sengaja tidak dibaca di sini, jadi data pribadi tidak mungkin ikut tersimpan.
const UMUM = ['/', '/jelajahi', '/tersimpan', '/tentang', '/kredit', '/privasi', '/lupa-kata-sandi', '/sitemap.xml', '/robots.txt'];

/** Halaman akun, yang isinya berbeda untuk setiap orang. */
const PRIBADI = ['/admin', '/daftar', '/akun', '/masuk', '/buat-akun'];
/** Yang tetap terbuka sebelum kata sandi sementara diganti. */
const SAAT_GANTI_SANDI = ['/akun/kata-sandi', '/api/akun/sandi', '/api/keluar'];

const diBawah = (jalur: string, awal: string) => jalur === awal || jalur.startsWith(`${awal}/`);

export const onRequest = defineMiddleware(async (konteks, lanjut) => {
  const { cache, cookies, locals, request, url } = konteks;
  const jalur = url.pathname;
  locals.pengguna = null;
  locals.admin = null;
  locals.wajibGanti = false;

  const umum = UMUM.includes(jalur) || jalur.startsWith('/usaha/');
  const token = umum ? undefined : cookies.get(namaCookie(url))?.value;
  const sesi = token ? await bacaSesi(env.DB, token) : null;
  if (sesi) {
    locals.pengguna = sesi.pengguna;
    locals.admin = sesi.admin;
    locals.wajibGanti = sesi.wajibGanti;
  }

  const api = diBawah(jalur, '/api');
  const membaca = ['GET', 'HEAD', 'OPTIONS'].includes(request.method);
  const khususAdmin = diBawah(jalur, '/admin') || diBawah(jalur, '/api/admin');
  let jawaban: Response;
  if (!membaca && request.headers.get('origin') !== url.origin) {
    jawaban = galat('TIDAK_BERHAK', 'Permintaan dari situs lain ditolak.');
  } else if (locals.wajibGanti && !SAAT_GANTI_SANDI.includes(jalur) && [...PRIBADI, '/api'].some((a) => diBawah(jalur, a))) {
    jawaban = api
      ? galat('TIDAK_BERHAK', 'Ganti kata sandi sementara dulu.')
      : konteks.redirect(`/akun/kata-sandi?ke=${encodeURIComponent(jalur + url.search)}`);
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

  // Setiap perubahan oleh pengurus langsung mengosongkan cache halaman umum.
  if (!membaca && khususAdmin && jawaban.ok) {
    try {
      await cache.invalidate({ tags: ['publik'] });
    } catch (e) {
      // Perubahan sudah tersimpan. Tanpa pengosongan, cache habis sendiri dalam beberapa menit.
      console.error('Cache gagal dikosongkan', e);
    }
  }

  // Kepala respons dari redirect atau fetch tidak selalu bisa diubah, jadi disalin dulu.
  const hasil = new Response(jawaban.body, jawaban);
  for (const [nama, nilai] of Object.entries(KEPALA)) hasil.headers.set(nama, nilai);
  if (url.protocol === 'https:') hasil.headers.set('strict-transport-security', 'max-age=31536000');
  // Website uji berisi data contoh, jadi tidak boleh muncul di Google.
  if (url.hostname.includes('-uji.')) hasil.headers.set('x-robots-tag', 'noindex');
  if (!hasil.headers.has('cache-control')) {
    const pribadi = api || token || PRIBADI.some((a) => diBawah(jalur, a));
    hasil.headers.set('cache-control', pribadi ? 'private, no-store' : 'public, max-age=60');
  }
  // Selain yang ditandai di sini, adapter selalu mengirim `no-store` ke Cloudflare.
  // Alamat http dilewati karena alamat situs ikut tertulis di halaman.
  if (url.protocol === 'https:' && hasil.status === 200) {
    if (umum) cache.set({ maxAge: 60, swr: 300, tags: ['publik'] });
    else if (diBawah(jalur, '/foto') && hasil.headers.get('cache-control')?.startsWith('public')) {
      cache.set({ maxAge: 3600, tags: ['publik'] });
    }
  }
  return hasil;
});
