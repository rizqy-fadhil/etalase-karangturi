import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { fotoDikenal } from '../../../../lib/data/foto';
import { kini } from '../../../../lib/data/umum';
import { tambahUsaha } from '../../../../lib/data/usaha';
import { aman, bacaEmail, bacaJson, isianSalah, objek, teksIsian } from '../../../../lib/http';
import { fotoIsi, periksaIsi } from '../../../../lib/usaha/validasi';

export const POST: APIRoute = ({ locals, request }) =>
  aman(async () => {
    const data = objek(await bacaJson(request));
    const hasil = periksaIsi(data.isi);
    const kolom = hasil.sah ? {} : hasil.galat;
    if (data.setuju !== true) kolom.setuju = 'Minta persetujuan pemilik dulu, lalu centang di sini.';
    const emailPemilik = bacaEmail(data.emailPemilik);
    if (data.emailPemilik && !emailPemilik) kolom.emailPemilik = 'Isi email akun Google yang lengkap, atau kosongkan.';
    if (!hasil.sah || Object.keys(kolom).length) return isianSalah(kolom);
    if (!(await fotoDikenal(env.DB, ...fotoIsi(hasil.isi)))) return isianSalah({ foto: 'Foto tidak dikenali. Unggah lagi.' });
    const id = await tambahUsaha(env.DB, locals.admin!, hasil.isi, {
      persetujuanPada: kini(),
      catatanAdmin: teksIsian(data.catatanAdmin, 500),
      identitasPemilik: emailPemilik,
    });
    return Response.json({ id }, { status: 201 });
  });
