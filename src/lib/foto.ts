export const BATAS_FOTO = {
  usaha: { besar: 300 * 1024, kecil: 40 * 1024 },
  produk: { besar: 100 * 1024, kecil: 40 * 1024 },
} as const;

export type UntukFoto = keyof typeof BATAS_FOTO;
export type JenisFoto = 'image/jpeg' | 'image/webp';
type Hasil = { sah: true; jenis: JenisFoto } | { sah: false; alasan: string };

const tolak = (alasan: string): Hasil => ({ sah: false, alasan });
const huruf = (isi: Uint8Array, mulai: number) =>
  String.fromCharCode(...isi.subarray(mulai, mulai + 4));

/**
 * Jenis foto ditentukan dari isinya. Foto dengan metadata Exif ditolak karena bisa
 * memuat lokasi rumah. Aplikasi sendiri selalu mengirim foto tanpa metadata.
 */
export function periksaFoto(isi: Uint8Array, batas: number): Hasil {
  if (isi.byteLength > batas) return tolak('Ukuran foto terlalu besar.');
  const lihat = new DataView(isi.buffer, isi.byteOffset, isi.byteLength);

  if (isi[0] === 0xff && isi[1] === 0xd8 && isi[2] === 0xff) {
    let posisi = 2;
    while (posisi + 4 <= isi.length && isi[posisi] === 0xff && isi[posisi + 1] !== 0xda) {
      if (isi[posisi + 1] === 0xe1) return tolak('Foto masih memuat metadata.');
      posisi += 2 + lihat.getUint16(posisi + 2);
    }
    return { sah: true, jenis: 'image/jpeg' };
  }

  if (isi.length >= 16 && huruf(isi, 0) === 'RIFF' && huruf(isi, 8) === 'WEBP') {
    let posisi = 12;
    while (posisi + 8 <= isi.length) {
      const nama = huruf(isi, posisi);
      if (nama === 'EXIF' || nama === 'XMP ') return tolak('Foto masih memuat metadata.');
      const ukuran = lihat.getUint32(posisi + 4, true);
      posisi += 8 + ukuran + (ukuran % 2);
    }
    return { sah: true, jenis: 'image/webp' };
  }
  return tolak('Berkas harus berupa foto JPEG atau WebP.');
}

export const alamatFoto = (id: string, ukuran: 'besar' | 'kecil' = 'kecil') =>
  `/foto/${id}/${ukuran}`;
