import { tokenBaru } from './data/umum';

export interface AkunGoogle {
  googleId: string;
  email: string;
  nama: string;
}

const base64url = (isi: Uint8Array) =>
  btoa(String.fromCharCode(...isi))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');

export const alamatKembali = (asal: string) => `${asal}/api/masuk/google/kembali`;

/** Menyiapkan alamat login Google beserta rahasia yang disimpan di cookie sementara. */
export async function mulaiGoogle(clientId: string, asal: string) {
  const state = tokenBaru();
  const pemeriksa = tokenBaru();
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(pemeriksa));
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.search = new URLSearchParams({
    client_id: clientId,
    redirect_uri: alamatKembali(asal),
    response_type: 'code',
    scope: 'openid email profile',
    state,
    code_challenge: base64url(new Uint8Array(hash)),
    code_challenge_method: 'S256',
    prompt: 'select_account',
  }).toString();
  return { url: url.href, state, pemeriksa };
}

/**
 * Membaca akun dari ID token. Tanda tangannya tidak diperiksa ulang karena token diterima
 * langsung dari Google lewat HTTPS, bukan dari browser.
 */
export function bacaIdToken(token: string, clientId: string, waktu = Date.now()): AkunGoogle | null {
  try {
    const isi = token.split('.')[1].replaceAll('-', '+').replaceAll('_', '/');
    const klaim = JSON.parse(
      new TextDecoder().decode(Uint8Array.from(atob(isi), (huruf) => huruf.charCodeAt(0))),
    ) as Record<string, unknown>;
    const sah =
      klaim.aud === clientId &&
      (klaim.iss === 'https://accounts.google.com' || klaim.iss === 'accounts.google.com') &&
      Number(klaim.exp) * 1000 > waktu &&
      klaim.email_verified === true &&
      typeof klaim.sub === 'string' &&
      typeof klaim.email === 'string';
    if (!sah) return null;
    const email = klaim.email as string;
    return { googleId: klaim.sub as string, email, nama: String(klaim.name || email.split('@')[0]) };
  } catch {
    return null;
  }
}

export async function tukarKode(
  kunci: { clientId: string; clientSecret: string },
  asal: string,
  kode: string,
  pemeriksa: string,
): Promise<AkunGoogle | null> {
  const jawaban = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({
      client_id: kunci.clientId,
      client_secret: kunci.clientSecret,
      code: kode,
      code_verifier: pemeriksa,
      grant_type: 'authorization_code',
      redirect_uri: alamatKembali(asal),
    }),
  });
  if (!jawaban.ok) return null;
  const { id_token } = (await jawaban.json()) as { id_token?: string };
  return id_token ? bacaIdToken(id_token, kunci.clientId) : null;
}

/** Hanya menerima alamat di situs ini, supaya tautan masuk tidak bisa mengarah ke situs lain. */
export function tujuanAman(ke: string | null | undefined, asal: string) {
  if (!ke?.startsWith('/')) return '/akun';
  try {
    const url = new URL(ke, asal);
    return url.origin === asal && !url.pathname.startsWith('/api/') ? url.pathname + url.search : '/akun';
  } catch {
    return '/akun';
  }
}
