import type { Produk } from './usaha/tipe';

export const rupiah = (nilai: number) => `Rp${String(nilai).replace(/\B(?=(\d{3})+$)/g, '.')}`;

export const tulisHarga = (produk: Pick<Produk, 'harga' | 'satuan'>) =>
  produk.harga === null
    ? 'Tanya harga'
    : rupiah(produk.harga) + (produk.satuan ? ` / ${produk.satuan}` : '');

/** Mengubah berbagai cara menulis nomor menjadi 628xxxx. Null bila bukan nomor HP Indonesia. */
export function rapikanWhatsapp(teks: string): string | null {
  let angka = teks.replace(/[\s().-]/g, '').replace(/^\+/, '');
  if (!/^\d+$/.test(angka)) return null;
  if (angka.startsWith('0')) angka = `62${angka.slice(1)}`;
  else if (angka.startsWith('8')) angka = `62${angka}`;
  return /^628\d{7,11}$/.test(angka) ? angka : null;
}

/** 6281234567890 menjadi 0812-3456-7890 agar mudah dibaca ulang. */
export const tulisWhatsapp = (nomor: string) =>
  `0${nomor.slice(2)}`.replace(/^(\d{4})(\d{4})(\d+)$/, '$1-$2-$3');

export const tautanWhatsapp = (nomor: string, pesan: string) =>
  `https://wa.me/${nomor}?text=${encodeURIComponent(pesan)}`;

export const buatSlug = (nama: string) =>
  nama
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/&/g, ' dan ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/, '') || 'usaha';

/** Misalnya "Admin Satu" menjadi "AS". */
export const inisial = (nama: string) =>
  nama
    .split(/\s+/)
    .slice(0, 2)
    .map((kata) => kata.charAt(0).toUpperCase())
    .join('');
