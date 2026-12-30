import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { lepasSesi, namaCookie } from '../../lib/cookie';
import { akhiriSesi } from '../../lib/data/sesi';

export const POST: APIRoute = async ({ cookies, redirect, url }) => {
  const token = cookies.get(namaCookie(url))?.value;
  if (token) await akhiriSesi(env.DB, token);
  lepasSesi(cookies, url);
  return redirect('/akun?pesan=keluar', 303);
};
