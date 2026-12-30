import type { Kategori, MetodeBayar } from '../konstanta';

/** Satu rentang per hari, misalnya ['05:30', '11:00']. Tutup sebelum buka berarti melewati tengah malam. */
export type JamBuka = (readonly [buka: string, tutup: string] | null)[];

export interface Produk {
  nama: string;
  harga: number | null;
  satuan: string | null;
  fotoId: string | null;
}

/** Isian yang dipakai formulir mitra, panel admin, impor, dan pengajuan. */
export interface IsiUsaha {
  nama: string;
  kategori: Kategori;
  alamat: string;
  whatsapp: string;
  deskripsi: string | null;
  jamBuka: JamBuka | null;
  metodeBayar: MetodeBayar[];
  titikMaps: string | null;
  instagram: string | null;
  tiktok: string | null;
  namaPemilik: string;
  foto: string[];
  produk: Produk[];
}
