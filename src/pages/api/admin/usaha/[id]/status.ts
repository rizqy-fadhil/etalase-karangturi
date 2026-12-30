import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { ubahStatus } from '../../../../../lib/data/usaha';
import { aman, bacaJson, galat, objek } from '../../../../../lib/http';

export const POST: APIRoute = ({ locals, params, request }) =>
  aman(async () => {
    const { status } = objek(await bacaJson(request));
    if (status !== 'tayang' && status !== 'disembunyikan') return galat('ISIAN_TIDAK_SAH', 'Status tidak dikenal.');
    const hasil = await ubahStatus(env.DB, locals.admin!, params.id!, status);
    if (hasil === 'tidak-ada') return galat('TIDAK_DITEMUKAN', 'Usaha tidak ditemukan.');
    if (hasil === 'tanpa-foto') {
      return galat('ISIAN_TIDAK_SAH', 'Tambahkan minimal satu foto usaha dulu lewat Ubah data.');
    }
    return Response.json({ status });
  });
