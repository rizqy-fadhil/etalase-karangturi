import { describe, expect, it } from 'vitest';
import { BATAS_FOTO_USAHA, periksaFoto } from '../src/lib/foto';

const berkas = (tanda: number[], ukuran = 64) => {
  const isi = new Uint8Array(ukuran);
  isi.set(tanda);
  return isi;
};
const JPEG = [0xff, 0xd8, 0xff];
const WEBP = [0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50];

describe('periksaFoto', () => {
  it('mengenali JPEG dan WebP dari isinya', () => {
    expect(periksaFoto(berkas(JPEG))).toEqual({ sah: true, jenis: 'image/jpeg' });
    expect(periksaFoto(berkas(WEBP))).toEqual({ sah: true, jenis: 'image/webp' });
  });

  it('menerima tepat di batas dan menolak satu byte di atasnya', () => {
    expect(periksaFoto(berkas(JPEG, BATAS_FOTO_USAHA)).sah).toBe(true);
    expect(periksaFoto(berkas(JPEG, BATAS_FOTO_USAHA + 1)).sah).toBe(false);
  });

  it('menolak HTML, RIFF yang bukan WebP, dan berkas kosong', () => {
    expect(periksaFoto(new TextEncoder().encode('<script>')).sah).toBe(false);
    expect(periksaFoto(berkas(WEBP.slice(0, 4))).sah).toBe(false);
    expect(periksaFoto(new Uint8Array()).sah).toBe(false);
  });
});
