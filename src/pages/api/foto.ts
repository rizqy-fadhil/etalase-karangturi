import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { bolehKirim } from '../../lib/data/batas';
import { simpanFoto } from '../../lib/data/foto';
import { BATAS_FOTO, periksaFoto } from '../../lib/foto';
import { bacaJson, belumMasuk, galat, objek } from '../../lib/http';

const POLA = /^[A-Za-z0-9+/]+={0,2}$/;

function bacaFoto(nilai: unknown, batas: number) {
  if (typeof nilai !== 'string' || nilai.length > Math.ceil(batas / 3) * 4 || !POLA.test(nilai)) {
    return null;
  }
  try {
    return periksaFoto(
      Uint8Array.from(atob(nilai), (huruf) => huruf.charCodeAt(0)),
      batas,
    );
  } catch {
    return null;
  }
}

export const POST: APIRoute = async ({ locals, request }) => {
  if (!locals.pengguna) return belumMasuk();
  const { untuk, besar, kecil } = objek(await bacaJson(request, 600 * 1024));
  if (untuk !== 'usaha' && untuk !== 'produk') {
    return galat('ISIAN_TIDAK_SAH', 'Foto tidak dikenali. Unggah lagi.');
  }
  const hasilBesar = bacaFoto(besar, BATAS_FOTO[untuk].besar);
  const hasilKecil = bacaFoto(kecil, BATAS_FOTO[untuk].kecil);
  if (!hasilBesar?.sah || !hasilKecil?.sah || hasilBesar.jenis !== hasilKecil.jenis) {
    const alasan = [hasilBesar, hasilKecil].find((hasil) => hasil && !hasil.sah);
    return galat('ISIAN_TIDAK_SAH', alasan?.sah === false ? alasan.alasan : 'Foto tidak bisa dibaca.');
  }
  if (!locals.admin && !(await bolehKirim(env.DB, 'foto', locals.pengguna.id))) {
    return galat('TERLALU_SERING', 'Terlalu banyak foto dikirim. Coba lagi satu jam lagi.');
  }
  const id = await simpanFoto(env.DB, {
    jenis: hasilBesar.jenis,
    untuk,
    besar: besar as string,
    kecil: kecil as string,
  });
  return Response.json({ id }, { status: 201 });
};
