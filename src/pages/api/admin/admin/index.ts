import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { tambahAdmin } from '../../../../lib/data/admin';
import { Bentrok } from '../../../../lib/data/umum';
import { bacaJson, isianSalah, objek, teksIsian } from '../../../../lib/http';

export const POST: APIRoute = async ({ locals, request }) => {
  const data = objek(await bacaJson(request));
  const nama = teksIsian(data.nama, 60);
  const email = teksIsian(data.email, 254);
  const kolom: Record<string, string> = {};
  if (!nama) kolom.nama = 'Isi nama pengurus.';
  if (!email || !/^[^\s@()<>,]+@[^\s@()<>,]+\.[a-z]{2,}$/i.test(email)) {
    kolom.email = 'Isi email akun Google yang lengkap.';
  }
  if (Object.keys(kolom).length) return isianSalah(kolom);
  try {
    await tambahAdmin(env.DB, locals.admin!, { nama: nama!, email: email! });
  } catch (sebab) {
    if (sebab instanceof Bentrok) return isianSalah({ email: 'Email ini sudah menjadi admin.' });
    throw sebab;
  }
  return Response.json({}, { status: 201 });
};
