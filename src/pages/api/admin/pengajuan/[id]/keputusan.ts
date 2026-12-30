import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { putuskan, type Keputusan } from '../../../../../lib/data/pengajuan';
import { aman, bacaJson, galat, isianSalah, objek, teksIsian } from '../../../../../lib/http';
import { PESAN, siapKirim } from '../../../../../lib/usaha/pesan';

const PILIHAN: Keputusan[] = ['setujui', 'minta_perbaikan', 'tolak'];

export const POST: APIRoute = ({ locals, params, request, url }) =>
  aman(async () => {
    const data = objek(await bacaJson(request));
    const keputusan = PILIHAN.find((pilihan) => pilihan === data.keputusan);
    if (!keputusan) return galat('ISIAN_TIDAK_SAH', 'Keputusan tidak dikenal.');
    const catatan = keputusan === 'setujui' ? null : teksIsian(data.catatan, 500);
    if (keputusan !== 'setujui' && !catatan) {
      return isianSalah({
        catatan: keputusan === 'tolak' ? 'Tulis alasannya.' : 'Tulis apa yang perlu diperbaiki.',
      });
    }
    const hasil = await putuskan(env.DB, locals.admin!, params.id!, {
      keputusan,
      catatan,
      putaran: Number(data.putaran),
      versi: typeof data.versi === 'number' ? data.versi : null,
    });
    if (!hasil) return galat('TIDAK_DITEMUKAN', 'Pengajuan tidak ditemukan.');

    const halaman = `${url.origin}/usaha/${hasil.slug}`;
    const ubah = hasil.token && `${url.origin}/ubah/${hasil.token}`;
    const pesan =
      keputusan === 'tolak'
        ? PESAN.tolak(hasil.nama, catatan!)
        : keputusan === 'minta_perbaikan'
          ? PESAN.perbaikan(hasil.nama, catatan!, ubah)
          : ubah
            ? PESAN.tayang(hasil.nama, halaman, ubah)
            : PESAN.berubah(hasil.nama, halaman);
    return Response.json({ kirim: siapKirim(hasil.whatsapp, pesan) });
  });
