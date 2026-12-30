import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { keluarkanAdmin } from '../../../../../lib/data/admin';
import { galat } from '../../../../../lib/http';

export const POST: APIRoute = async ({ locals, params }) => {
  const alasan = await keluarkanAdmin(env.DB, locals.admin!, params.id!);
  return alasan ? galat('SUDAH_BERUBAH', alasan) : Response.json({});
};
