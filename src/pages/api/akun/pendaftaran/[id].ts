import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { terimaKiriman } from '../../../../lib/data/kiriman';
import { kirimUlang, pendaftaranSaya } from '../../../../lib/data/pengajuan';
import { aman, belumMasuk, galat } from '../../../../lib/http';

/** Mengirim ulang pendaftaran yang belum diputuskan. */
export const POST: APIRoute = (konteks) =>
  aman(async () => {
    const { pengguna } = konteks.locals;
    if (!pengguna) return belumMasuk();
    const id = konteks.params.id!;
    if (!(await pendaftaranSaya(env.DB, pengguna.identitas, id))) {
      return galat('TIDAK_DITEMUKAN', 'Pendaftaran ini tidak ditemukan di akun Anda.');
    }
    const kiriman = await terimaKiriman(env.DB, konteks, pengguna, false);
    if (kiriman instanceof Response) return kiriman;
    await kirimUlang(env.DB, id, pengguna.identitas, kiriman.isi);
    return Response.json({}, { status: 201 });
  });
