import { identitasWhatsapp } from './identitas';

/**
 * Kata sandi tidak pernah dikirim ke server. Browser mengubahnya menjadi kunci 256 bit dengan
 * PBKDF2, lalu server hanya menyimpan hash dari kunci itu. Pekerjaan berat ada di HP karena
 * Workers gratis membatasi CPU sekitar 10 ms per permintaan.
 */
const PUTARAN = 600_000;
export const SANDI_MINIMAL = 10;
export const BENTUK_KUNCI = /^[\w-]{43}$/;

export async function turunkanKunci(sandi: string, identitas: string) {
  const teks = new TextEncoder();
  const bahan = await crypto.subtle.importKey('raw', teks.encode(sandi.normalize('NFKC')), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const hasil = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: teks.encode(`etalase-karangturi|${identitas}`), iterations: PUTARAN },
    bahan,
    256,
  );
  return btoa(String.fromCharCode(...new Uint8Array(hasil)))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');
}

const URUTAN = '01234567890123456789 98765432109876543210 abcdefghijklmnopqrstuvwxyz qwertyuiopasdfghjklzxcvbnm';

/** Mengembalikan pesan bila kata sandi terlalu mudah ditebak. */
export function periksaSandi(sandi: string, identitas = ''): string | null {
  const isi = sandi.toLowerCase();
  if (sandi.length < SANDI_MINIMAL) return `Pakai minimal ${SANDI_MINIMAL} huruf atau angka.`;
  const nomor = identitasWhatsapp(identitas) ? identitas.slice(2) : identitas;
  if ((nomor && isi.includes(nomor)) || URUTAN.includes(isi) || new Set(isi).size < 4) {
    return 'Terlalu mudah ditebak. Coba gabungan beberapa kata.';
  }
  return null;
}

const KATA = [
  'pudak', 'krawu', 'legen', 'jubung', 'ayas', 'bandeng', 'siwalan', 'kopi', 'teh', 'gula', 'melati', 'kenanga',
  'mawar', 'pagi', 'sore', 'senja', 'hujan', 'angin', 'laut', 'ombak', 'perahu', 'jaring', 'pasir', 'kerang',
  'batik', 'kebaya', 'songket', 'payung', 'sepeda', 'lentera', 'jendela', 'halaman',
];

/** Misalnya "pudak-senja-perahu-4821". Dibuat di browser pengurus, jadi server tidak pernah melihatnya. */
export function buatSandiSementara() {
  const acak = crypto.getRandomValues(new Uint32Array(4));
  // Sisa bagi 32 dan 10.000 dari angka 32 bit hampir rata, jadi tidak perlu diulang.
  const kata = [...acak.slice(0, 3)].map((n) => KATA[n % KATA.length]);
  return [...kata, String(acak[3] % 10_000).padStart(4, '0')].join('-');
}
