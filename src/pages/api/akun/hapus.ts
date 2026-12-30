import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { lepasSesi } from '../../../lib/cookie';
import { hapusAkun } from '../../../lib/data/akun';

export const POST: APIRoute = async ({ cookies, locals, redirect, url }) => {
  if (!locals.pengguna) return redirect('/akun', 303);
  await hapusAkun(env.DB, locals.pengguna);
  lepasSesi(cookies, url);
  return redirect('/akun?pesan=terhapus', 303);
};
