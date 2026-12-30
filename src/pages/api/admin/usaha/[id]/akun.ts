import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { ubahAkunUsaha } from '../../../../../lib/data/akun';
import { Bentrok } from '../../../../../lib/data/umum';
import { aman, bacaEmail, bacaJson, galat, isianSalah, objek } from '../../../../../lib/http';
import { PESAN, siapKirim } from '../../../../../lib/usaha/pesan';

/** Menghubungkan (POST) atau melepas (DELETE) akun Google pemilik. */
const tangani: APIRoute = ({ locals, params, request, url }) =>
  aman(async () => {
    const email = bacaEmail(objek(await bacaJson(request)).email);
    if (!email) return isianSalah({ email: 'Isi email akun Google yang lengkap.' });
    const hubungkan = request.method === 'POST';
    try {
      const usaha = await ubahAkunUsaha(env.DB, locals.admin!, params.id!, email, hubungkan);
      if (!usaha) return galat('TIDAK_DITEMUKAN', 'Usaha tidak ditemukan.');
      if (!hubungkan) return Response.json({});
      const pesan = PESAN.terhubung(usaha.nama, email, `${url.origin}/akun`);
      return Response.json({ kirim: siapKirim(usaha.whatsapp, pesan) });
    } catch (sebab) {
      if (hubungkan && sebab instanceof Bentrok) return isianSalah({ email: 'Email ini sudah terhubung.' });
      throw sebab;
    }
  });
export { tangani as DELETE, tangani as POST };
