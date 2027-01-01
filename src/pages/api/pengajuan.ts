import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { terimaKiriman } from '../../lib/data/kiriman';
import { kirimPendaftaran } from '../../lib/data/pengajuan';
import { belumMasuk } from '../../lib/http';

export const POST: APIRoute = async (konteks) => {
  const { pengguna } = konteks.locals;
  if (!pengguna) return belumMasuk();
  const kiriman = await terimaKiriman(env.DB, konteks, pengguna, true);
  if (kiriman instanceof Response) return kiriman;
  await kirimPendaftaran(env.DB, pengguna.identitas, kiriman.isi);
  return Response.json({}, { status: 201 });
};
