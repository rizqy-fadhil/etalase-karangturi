export const KATEGORI = ['Makanan', 'Minuman', 'Camilan', 'Oleh-oleh', 'Jasa', 'Toko'] as const;
export type Kategori = (typeof KATEGORI)[number];

export const METODE_BAYAR = ['Tunai', 'QRIS', 'Transfer'] as const;
export type MetodeBayar = (typeof METODE_BAYAR)[number];

/** Indeks 0 adalah Minggu, sama seperti Date.getUTCDay(). */
export const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'] as const;
/** Urutan tampil dimulai dari Senin. */
export const URUTAN_HARI = [1, 2, 3, 4, 5, 6, 0] as const;

export const BATAS = {
  fotoUsaha: 3,
  produk: 60,
  nama: 60,
  alamat: 160,
  deskripsi: 400,
  namaProduk: 80,
  satuan: 20,
  harga: 100_000_000,
} as const;

/**
 * Nomor WhatsApp pengurus untuk umum, misalnya '6281234567890'. Selama kosong, halaman bantuan
 * meminta warga menemui pengurus langsung.
 */
export const WHATSAPP_PENGURUS = '';
