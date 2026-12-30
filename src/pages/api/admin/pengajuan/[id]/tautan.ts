import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { tautanPerbaikan } from '../../../../../lib/data/pengajuan';
import { aman, galat } from '../../../../../lib/http';
import { PESAN, siapKirim } from '../../../../../lib/usaha/pesan';

/** Membuat ulang tautan perbaikan untuk pendaftaran yang belum punya usaha. */
export const POST: APIRoute = ({ locals, params, url }) =>
  aman(async () => {
    const hasil = await tautanPerbaikan(env.DB, locals.admin!, params.id!);
    if (!hasil) return galat('TIDAK_DITEMUKAN', 'Pengajuan tidak ditemukan.');
    const pesan = PESAN.perbaikan(hasil.nama, hasil.catatan ?? '', `${url.origin}/ubah/${hasil.token}`);
    return Response.json({ kirim: siapKirim(hasil.whatsapp, pesan) }, { status: 201 });
  });
