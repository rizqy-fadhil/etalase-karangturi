import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { buatTautanUsaha, cabutTautanUsaha } from '../../../../../lib/data/tautan';
import { aman, galat } from '../../../../../lib/http';
import { PESAN, siapKirim } from '../../../../../lib/usaha/pesan';

const tidakAda = () => galat('TIDAK_DITEMUKAN', 'Usaha tidak ditemukan.');

/** Membuat tautan baru. Tautan lama langsung tidak berlaku. */
export const POST: APIRoute = ({ locals, params, url }) =>
  aman(async () => {
    const hasil = await buatTautanUsaha(env.DB, locals.admin!, params.id!);
    if (!hasil) return tidakAda();
    const pesan = PESAN.tautan(hasil.nama, `${url.origin}/ubah/${hasil.token}`);
    return Response.json({ kirim: siapKirim(hasil.whatsapp, pesan) }, { status: 201 });
  });

export const DELETE: APIRoute = ({ locals, params }) =>
  aman(async () =>
    (await cabutTautanUsaha(env.DB, locals.admin!, params.id!)) ? Response.json({}) : tidakAda(),
  );
