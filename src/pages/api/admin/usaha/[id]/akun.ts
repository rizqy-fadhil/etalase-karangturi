import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { ubahAkunUsaha } from '../../../../../lib/data/akun';
import { Bentrok } from '../../../../../lib/data/umum';
import { aman, bacaEmail, bacaJson, galat, isianSalah, objek, teksIsian } from '../../../../../lib/http';
import { PESAN, siapKirim } from '../../../../../lib/usaha/pesan';

/** Menghubungkan (POST) akun Google pemilik, atau melepas (DELETE) akun apa pun. */
const tangani: APIRoute = ({ locals, params, request, url }) =>
  aman(async () => {
    const data = objek(await bacaJson(request));
    const hubungkan = request.method === 'POST';
    const email = hubungkan ? bacaEmail(data.email) : teksIsian(data.identitas, 254);
    if (!email) return isianSalah({ email: 'Isi email akun Google yang lengkap.' });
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
