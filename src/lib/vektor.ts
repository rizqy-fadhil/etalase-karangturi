import type { Kategori } from './konstanta';

/** Nama berkas di public/images/vektor. */
export const VEKTOR_KATEGORI: Record<Kategori, string> = {
  Makanan: 'makanan',
  Minuman: 'minuman',
  Camilan: 'camilan',
  'Oleh-oleh': 'oleh-oleh',
  Jasa: 'jasa',
  Toko: 'toko',
};

// Kata yang dicari hanya berlaku di kategorinya, supaya "Kopi" di toko tidak dianggap minuman.
const KHUSUS: [Kategori, RegExp, string][] = [
  ['Makanan', /\b(sate|satay|steak)\b/i, 'sate'],
  ['Makanan', /\b(mie|mi|seblak|bakso|soto|rawon|bubur|ramen|chinese food)\b/i, 'mangkuk'],
  ['Makanan', /\b(nasi|sego|krawu|pecel)\b/i, 'nasi-krawu'],
  ['Minuman', /\b(kopi|warkop|coffee|thai tea)\b/i, 'kopi'],
  ['Camilan', /\b(roti|martabak|terang bulan|kue|pancake|donat|brownies)\b/i, 'roti'],
  ['Oleh-oleh', /\b(otak-otak|bandeng)\b/i, 'makanan'],
  ['Jasa', /\b(salon|barber|barbershop|potong rambut)\b/i, 'salon'],
  ['Jasa', /\b(motor|mobil|bengkel|car wash|cuci)\b/i, 'mobil'],
  ['Toko', /\b(listrik|lampu|elektronik)\b/i, 'lampu'],
  ['Toko', /\b(bangunan|keramik|cat)\b/i, 'bangunan'],
  ['Toko', /\b(textile|tekstil|kain|busana)\b/i, 'jasa'],
];

/** Gambar untuk usaha yang belum punya foto. */
export const vektorUsaha = (kategori: Kategori, nama = '') =>
  KHUSUS.find(([untuk, pola]) => untuk === kategori && pola.test(nama))?.[2] ?? VEKTOR_KATEGORI[kategori];
