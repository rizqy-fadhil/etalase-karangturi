import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { ambilFoto } from '../../../lib/data/foto';

export const GET: APIRoute = async ({ params, locals }) => {
  const { id, ukuran } = params;
  if (!id || (ukuran !== 'besar' && ukuran !== 'kecil')) return new Response(null, { status: 404 });
  const foto = await ambilFoto(env.DB, id, ukuran, Boolean(locals.admin));
  if (!foto) return new Response(null, { status: 404 });
  return new Response(
    Uint8Array.from(atob(foto.isi), (huruf) => huruf.charCodeAt(0)),
    {
      headers: {
        'content-type': foto.jenis,
        // Satu hari, supaya foto usaha yang disembunyikan tidak lama tertinggal di HP.
        'cache-control': foto.umum ? 'public, max-age=86400' : 'private, no-store',
      },
    },
  );
};
