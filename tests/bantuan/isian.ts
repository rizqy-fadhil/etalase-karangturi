import { idFoto } from './db';

/** Isian usaha yang lengkap dan sah, dalam bentuk mentah dari formulir. */
export const isian = (ubah: Record<string, unknown> = {}) => ({
  nama: 'Krawu Pojok',
  kategori: 'Makanan',
  alamat: 'RT 02/RW 01',
  whatsapp: '0800 0000 001',
  namaPemilik: 'Pemilik Contoh',
  foto: [idFoto(1)],
  produk: [{ nama: 'Nasi krawu', harga: 15000 }],
  ...ubah,
});
