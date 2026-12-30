import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { bacaCadangan, TABEL_CADANGAN } from '../../../lib/data/cadangan';
import { galat } from '../../../lib/http';

export const GET: APIRoute = async ({ url }) => {
  const tabel = TABEL_CADANGAN.find((nama) => nama === url.searchParams.get('tabel'));
  if (!tabel) return galat('ISIAN_TIDAK_SAH', 'Tabel tidak dikenal.');
  return Response.json(await bacaCadangan(env.DB, tabel, Number(url.searchParams.get('setelah')) || 0));
};
