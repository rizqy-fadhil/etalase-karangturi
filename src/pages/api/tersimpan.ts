import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { ubahTersimpan } from '../../lib/data/akun';
import { bacaJson, galat, objek } from '../../lib/http';

const slug = (nilai: unknown) =>
  Array.isArray(nilai) ? nilai.filter((satu): satu is string => typeof satu === 'string') : [];

export const POST: APIRoute = async ({ locals, request }) => {
  if (!locals.pengguna) return galat('BELUM_MASUK', 'Masuk dulu untuk menyimpan ke akun.');
  const { tambah, hapus } = objek(await bacaJson(request));
  return Response.json({ slug: await ubahTersimpan(env.DB, locals.pengguna.id, slug(tambah), slug(hapus)) });
};
