import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { fotoDikenal } from '../../../../../lib/data/foto';
import { ubahUsaha } from '../../../../../lib/data/usaha';
import { aman, bacaJson, galat, isianSalah, objek, teksIsian } from '../../../../../lib/http';
import { fotoIsi, periksaIsi } from '../../../../../lib/usaha/validasi';

export const PUT: APIRoute = ({ locals, params, request }) =>
  aman(async () => {
    const data = objek(await bacaJson(request));
    const hasil = periksaIsi(data.isi);
    if (!hasil.sah) return isianSalah(hasil.galat);
    if (!(await fotoDikenal(env.DB, ...fotoIsi(hasil.isi)))) return isianSalah({ foto: 'Foto tidak dikenali. Unggah lagi.' });
    const id = params.id!;
    const catatan = teksIsian(data.catatanAdmin, 500);
    return (await ubahUsaha(env.DB, locals.admin!, id, Number(data.versi), hasil.isi, catatan))
      ? Response.json({ id })
      : galat('TIDAK_DITEMUKAN', 'Usaha tidak ditemukan.');
  });
