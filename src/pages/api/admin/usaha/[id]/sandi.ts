import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { sandiPemilik } from '../../../../../lib/data/akun';
import { Bentrok } from '../../../../../lib/data/umum';
import { rapikanWhatsapp, tulisWhatsapp } from '../../../../../lib/format';
import { bacaJson, galat, isianSalah, objek } from '../../../../../lib/http';
import { BENTUK_KUNCI } from '../../../../../lib/sandi';
import { PESAN, siapKirim } from '../../../../../lib/usaha/pesan';

/** Membuatkan akun atau kata sandi baru untuk pemilik. Pesannya dikirim ke nomor akun itu sendiri. */
export const POST: APIRoute = async ({ locals, params, request, url }) => {
  const data = objek(await bacaJson(request));
  const identitas = rapikanWhatsapp(String(data.identitas ?? ''));
  const kunci = String(data.kunci ?? '');
  if (!identitas) return isianSalah({ identitas: 'Isi nomor WhatsApp pemilik yang aktif.' });
  if (!BENTUK_KUNCI.test(kunci)) return isianSalah({ identitas: 'Kata sandi belum terbentuk. Muat ulang halaman.' });
  try {
    const usaha = await sandiPemilik(env.DB, locals.admin!, params.id!, { identitas, kunci });
    if (!usaha) return galat('TIDAK_DITEMUKAN', 'Usaha tidak ditemukan.');
    return Response.json({
      judul: `Akun pemilik ${usaha.nama} siap dipakai`,
      kirim: siapKirim(identitas, PESAN.sandi(usaha.nama, tulisWhatsapp(identitas), `${url.origin}/masuk`)),
    });
  } catch (sebab) {
    if (sebab instanceof Bentrok) return isianSalah({ identitas: 'Akun ini tidak bisa diubah dari sini. Muat ulang halaman.' });
    throw sebab;
  }
};
