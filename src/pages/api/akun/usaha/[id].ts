import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { milikSaya } from '../../../../lib/data/akun';
import { terimaKiriman } from '../../../../lib/data/kiriman';
import { kirimPerubahan } from '../../../../lib/data/pengajuan';
import { aman, belumMasuk, galat } from '../../../../lib/http';

export const POST: APIRoute = (konteks) =>
  aman(async () => {
    const { locals, params } = konteks;
    if (!locals.pengguna) return belumMasuk();
    if (!(await milikSaya(env.DB, locals.pengguna.identitas, params.id!))) {
      return galat('TIDAK_DITEMUKAN', 'Usaha ini belum dihubungkan ke akun Anda.');
    }
    const kiriman = await terimaKiriman(env.DB, konteks, locals.pengguna, false);
    if (kiriman instanceof Response) return kiriman;
    await kirimPerubahan(env.DB, params.id!, locals.pengguna.identitas, kiriman.versi, kiriman.isi);
    return Response.json({}, { status: 201 });
  });
