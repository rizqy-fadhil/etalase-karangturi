import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { cookieGoogle } from '../../../../lib/cookie';
import { mulaiGoogle, tujuanAman } from '../../../../lib/google';

export const GET: APIRoute = async ({ cookies, redirect, url }) => {
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) return redirect('/masuk?pesan=belum-siap');
  const { url: tujuan, state, pemeriksa } = await mulaiGoogle(env.GOOGLE_CLIENT_ID, url.origin);
  const ke = tujuanAman(url.searchParams.get('ke'), url.origin);
  cookies.set(cookieGoogle.nama, JSON.stringify({ state, pemeriksa, ke }), cookieGoogle.pilihan(url));
  return redirect(tujuan);
};
