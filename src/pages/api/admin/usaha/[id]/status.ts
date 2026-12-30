import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { ubahStatus } from '../../../../../lib/data/usaha';
import { aman, bacaJson, galat, objek } from '../../../../../lib/http';

export const POST: APIRoute = ({ locals, params, request }) =>
  aman(async () => {
    const { status } = objek(await bacaJson(request));
    if (status !== 'tayang' && status !== 'disembunyikan') return galat('ISIAN_TIDAK_SAH', 'Status tidak dikenal.');
    return (await ubahStatus(env.DB, locals.admin!, params.id!, status))
      ? Response.json({ status })
      : galat('TIDAK_DITEMUKAN', 'Usaha tidak ditemukan.');
  });
