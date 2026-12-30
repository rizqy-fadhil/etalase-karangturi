import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { bacaUsaha } from '../../../lib/data/usaha';
import { galat } from '../../../lib/http';
import { svgQr } from '../../../lib/qr';

/** QR beranda, atau QR satu usaha dengan `?usaha={id}`. */
export const GET: APIRoute = async ({ url }) => {
  const id = url.searchParams.get('usaha');
  const usaha = id ? await bacaUsaha(env.DB, id) : null;
  if (id && !usaha) return galat('TIDAK_DITEMUKAN', 'Usaha tidak ditemukan.');
  return new Response(svgQr(usaha ? `${url.origin}/usaha/${usaha.slug}` : url.origin), {
    headers: {
      'content-type': 'image/svg+xml',
      'content-disposition': `attachment; filename="qr-${usaha?.slug ?? 'beranda'}.svg"`,
    },
  });
};
