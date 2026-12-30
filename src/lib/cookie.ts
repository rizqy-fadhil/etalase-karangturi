import type { AstroCookies } from 'astro';
import { LAMA_SESI } from './data/sesi';

/** Awalan __Host- membuat browser menolak cookie dari subdomain lain. Hanya berlaku di HTTPS. */
export const namaCookie = (url: URL) => (url.protocol === 'https:' ? '__Host-sesi' : 'sesi');

const dasar = (url: URL) =>
  ({ path: '/', sameSite: 'lax', secure: url.protocol === 'https:' }) as const;

export function pasangSesi(cookies: AstroCookies, url: URL, token: string) {
  cookies.set(namaCookie(url), token, { ...dasar(url), httpOnly: true, maxAge: LAMA_SESI });
  // Penanda tanpa rahasia supaya halaman umum tahu tampilan mana yang dipakai.
  cookies.set('masuk', '1', { ...dasar(url), maxAge: LAMA_SESI });
}

export function lepasSesi(cookies: AstroCookies, url: URL) {
  cookies.delete(namaCookie(url), dasar(url));
  cookies.delete('masuk', dasar(url));
}

/** Titipan selama pengunjung berada di halaman login Google. */
export const cookieGoogle = {
  nama: 'masuk_google',
  pilihan: (url: URL) =>
    ({
      path: '/api/masuk/google',
      sameSite: 'lax',
      secure: url.protocol === 'https:',
      httpOnly: true,
      maxAge: 600,
    }) as const,
};
