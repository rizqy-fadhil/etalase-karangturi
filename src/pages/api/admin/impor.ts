import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { pratinjauImpor, simpanImpor } from '../../../lib/data/impor';
import { aman, bacaJson, galat, objek } from '../../../lib/http';
import type { UsahaImpor } from '../../../lib/usaha/spreadsheet';

const PALING_BANYAK = 300;

function bacaUsaha(nilai: unknown): UsahaImpor {
  const data = objek(nilai);
  const isi = objek(data.isi);
  const teks = (kunci: string) => String(data[kunci] ?? '').trim();
  return {
    baris: Number(data.baris) || 0,
    id: teks('id'),
    slug: teks('slug'),
    setuju: teks('setuju'),
    catatanAdmin: teks('catatanAdmin'),
    isi: { ...isi, produk: Array.isArray(isi.produk) ? isi.produk.map(objek) : [] },
  };
}

/** `?pratinjau=1` hanya memeriksa. Tanpa itu, satu usaha disimpan setiap permintaan. */
export const POST: APIRoute = ({ locals, request, url }) =>
  aman(async () => {
    const data = objek(await bacaJson(request, 2 * 1024 * 1024));
    if (!url.searchParams.has('pratinjau')) {
      return Response.json(await simpanImpor(env.DB, locals.admin!, bacaUsaha(data.usaha)));
    }
    if (!Array.isArray(data.daftar) || !data.daftar.length) return galat('ISIAN_TIDAK_SAH', 'Berkas ini tidak berisi usaha.');
    if (data.daftar.length > PALING_BANYAK) {
      return galat('TERLALU_BESAR', `Paling banyak ${PALING_BANYAK} usaha sekali impor. Bagi berkasnya.`);
    }
    return Response.json({ hasil: await pratinjauImpor(env.DB, data.daftar.map(bacaUsaha)) });
  });
