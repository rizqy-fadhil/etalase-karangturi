import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { milikSaya } from '../../../../lib/data/akun';
import { terimaKiriman } from '../../../../lib/data/kiriman';
import { kirimPerubahan } from '../../../../lib/data/pengajuan';
import { aman, galat } from '../../../../lib/http';

export const POST: APIRoute = (konteks) =>
  aman(async () => {
    const { locals, params } = konteks;
    if (!locals.pengguna) return galat('BELUM_MASUK', 'Sesi berakhir. Masuk lagi, lalu ulangi.');
    if (!(await milikSaya(env.DB, locals.pengguna.email, params.id!))) {
      return galat('TIDAK_DITEMUKAN', 'Usaha ini belum dihubungkan ke akun Anda.');
    }
    const kiriman = await terimaKiriman(env.DB, konteks, false);
    if (kiriman instanceof Response) return kiriman;
    await kirimPerubahan(env.DB, params.id!, kiriman.versi, kiriman.isi);
    return Response.json({}, { status: 201 });
  });
