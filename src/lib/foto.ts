export const BATAS_FOTO_USAHA = 300 * 1024;

type Hasil = { sah: true; jenis: string } | { sah: false; alasan: string };

const cocok = (isi: Uint8Array, mulai: number, tanda: number[]) =>
  tanda.every((nilai, i) => isi[mulai + i] === nilai);

/** Jenis foto ditentukan dari isinya, bukan dari nama berkas atau header kiriman. */
export function periksaFoto(isi: Uint8Array, batas = BATAS_FOTO_USAHA): Hasil {
  if (isi.byteLength > batas) return { sah: false, alasan: 'Ukuran foto terlalu besar.' };
  if (cocok(isi, 0, [0xff, 0xd8, 0xff])) return { sah: true, jenis: 'image/jpeg' };
  if (cocok(isi, 0, [0x52, 0x49, 0x46, 0x46]) && cocok(isi, 8, [0x57, 0x45, 0x42, 0x50])) {
    return { sah: true, jenis: 'image/webp' };
  }
  return { sah: false, alasan: 'Berkas harus berupa foto JPEG atau WebP.' };
}
