import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { cookieGoogle, pasangSesi } from '../../../../lib/cookie';
import { bolehKirim } from '../../../../lib/data/batas';
import { mulaiSesi } from '../../../../lib/data/sesi';
import { tujuanAman, tukarKode } from '../../../../lib/google';
import { alamatPengirim, objek } from '../../../../lib/http';

function bacaTitipan(nilai: string | undefined) {
  try {
    return objek(JSON.parse(nilai ?? 'null'));
  } catch {
    return {};
  }
}

export const GET: APIRoute = async (konteks) => {
  const { cookies, redirect, url } = konteks;
  const { state, pemeriksa, ke } = bacaTitipan(cookies.get(cookieGoogle.nama)?.value);
  cookies.delete(cookieGoogle.nama, { path: cookieGoogle.pilihan(url).path });
  const kode = url.searchParams.get('code');
  if (!kode || typeof state !== 'string' || url.searchParams.get('state') !== state) {
    return redirect('/masuk?pesan=gagal');
  }
  if (!(await bolehKirim(env.DB, 'masuk', alamatPengirim(konteks)))) return redirect('/masuk?pesan=gagal');
  const akun = await tukarKode(
    { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET },
    url.origin,
    kode,
    String(pemeriksa),
  );
  if (!akun) return redirect('/masuk?pesan=gagal');
  pasangSesi(cookies, url, await mulaiSesi(env.DB, akun));
  return redirect(tujuanAman(String(ke), url.origin));
};
