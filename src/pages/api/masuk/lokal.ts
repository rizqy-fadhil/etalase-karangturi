import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { pasangSesi } from '../../../lib/cookie';
import { mulaiSesi } from '../../../lib/data/sesi';
import { tujuanAman } from '../../../lib/google';

/** Login tanpa Google untuk pengembangan. Pada hasil build, endpoint ini selalu 404. */
export const POST: APIRoute = async ({ cookies, redirect, request, url }) => {
  if (!import.meta.env.DEV || url.hostname !== 'localhost') return new Response(null, { status: 404 });
  const isian = await request.formData();
  const email = String(isian.get('email')).toLowerCase();
  if (!/^\w+@contoh\.id$/.test(email)) return redirect('/masuk?pesan=gagal');
  const nama = email.split('@')[0];
  pasangSesi(cookies, url, await mulaiSesi(env.DB, { googleId: `lokal-${nama}`, email, nama }));
  return redirect(tujuanAman(String(isian.get('ke')), url.origin));
};
