import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { sandiAdmin } from '../../../../../lib/data/admin';
import { bacaJson, galat, objek } from '../../../../../lib/http';
import { BENTUK_KUNCI } from '../../../../../lib/sandi';

/** Kata sandi sementara untuk pengurus lain yang lupa. */
export const POST: APIRoute = async ({ locals, params, request }) => {
  const kunci = String(objek(await bacaJson(request)).kunci ?? '');
  const admin = BENTUK_KUNCI.test(kunci) ? await sandiAdmin(env.DB, locals.admin!, params.id!, kunci) : null;
  if (!admin) return galat('TIDAK_DITEMUKAN', 'Akun ini tidak bisa dibuatkan kata sandi dari sini.');
  return Response.json(admin);
};
