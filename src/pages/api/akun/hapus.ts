import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { lepasSesi } from '../../../lib/cookie';
import { hapusAkun } from '../../../lib/data/akun';

export const POST: APIRoute = async ({ cookies, locals, redirect, url }) => {
  if (!locals.pengguna) return redirect('/akun', 303);
  if (!(await hapusAkun(env.DB, locals.pengguna))) return redirect('/akun?pesan=minta-pengurus', 303);
  lepasSesi(cookies, url);
  return redirect('/akun?pesan=terhapus', 303);
};
