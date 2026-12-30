import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { terimaKiriman } from '../../lib/data/kiriman';
import { kirimPendaftaran } from '../../lib/data/pengajuan';

export const POST: APIRoute = async (konteks) => {
  const kiriman = await terimaKiriman(env.DB, konteks, true);
  if (kiriman instanceof Response) return kiriman;
  await kirimPendaftaran(env.DB, kiriman.isi);
  return Response.json({}, { status: 201 });
};
