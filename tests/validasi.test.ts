import { describe, expect, it } from 'vitest';
import { buatSlug, rapikanWhatsapp, rupiah, tulisWhatsapp } from '../src/lib/format';
import { bacaHarga, periksaIsi } from '../src/lib/usaha/validasi';
import { idFoto } from './bantuan/db';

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
const galat = (ubah: Record<string, unknown>) => {
  const hasil = periksaIsi(isian(ubah));
  return hasil.sah ? {} : hasil.galat;
};

describe('periksaIsi', () => {
  it('menerima isian wajib saja dan mengisi sisanya dengan kosong', () => {
    const hasil = periksaIsi(isian({ nama: '  Krawu   Pojok ' }));
    expect(hasil).toMatchObject({
      sah: true,
      isi: { nama: 'Krawu Pojok', whatsapp: '628000000001', deskripsi: null, jamBuka: null, metodeBayar: [], titikMaps: null },
    });
  });

  it('menunjuk kolom wajib yang kosong', () => {
    const hasil = periksaIsi({});
    expect(hasil.sah).toBe(false);
    if (!hasil.sah) {
      expect(Object.keys(hasil.galat).sort()).toEqual(['alamat', 'foto', 'kategori', 'nama', 'namaPemilik', 'produk', 'whatsapp']);
    }
  });

  it.each([null, 'teks', 5, []])('tidak gagal untuk masukan aneh: %j', (masukan) => {
    expect(periksaIsi(masukan).sah).toBe(false);
  });

  it('hanya menerima tautan Google Maps', () => {
    for (const benar of ['https://maps.app.goo.gl/abc123', 'https://www.google.com/maps/place/x', 'Warung http://maps.google.com/?q=1,2']) {
      expect(galat({ titikMaps: benar }), benar).toEqual({});
    }
    for (const salah of ['javascript:alert(1)', 'https://google.com.jahat.id/maps', 'https://www.google.com/url?q=https://jahat.id', 'https://goo.gl/abc', 'Karangturi']) {
      expect(galat({ titikMaps: salah }), salah).toHaveProperty('titikMaps');
    }
  });

  it('merapikan akun media sosial', () => {
    const hasil = periksaIsi(isian({ instagram: 'https://www.instagram.com/Krawu.Pojok/?hl=id', tiktok: '@krawu' }));
    expect(hasil).toMatchObject({ isi: { instagram: 'krawu.pojok', tiktok: 'krawu' } });
    expect(galat({ instagram: 'krawu pojok' })).toHaveProperty('instagram');
  });

  it('memeriksa jam per hari', () => {
    expect(galat({ jamBuka: [null, ['08:00', '16:00'], null, null, null, null, null] })).toEqual({});
    expect(galat({ jamBuka: [null, ['08:00', ''], null, null, null, null, null] })).toHaveProperty(['jamBuka.1']);
    expect(galat({ jamBuka: [['25:00', '08:00']] })).toHaveProperty(['jamBuka.0']);
  });

  it('memeriksa produk satu per satu dan batas jumlahnya', () => {
    expect(galat({ produk: [{ nama: 'A' }, { nama: '', harga: -1 }] })).toEqual({
      'produk.1.nama': 'Isi nama produk.',
      'produk.1.harga': 'Isi harga dengan angka saja, misalnya 15000.',
    });
    expect(galat({ produk: Array(61).fill({ nama: 'A' }) })).toHaveProperty('produk');
  });

  it('membatasi foto usaha sampai tiga', () => {
    expect(galat({ foto: [1, 2, 3, 4].map(idFoto) })).toHaveProperty('foto');
    expect(galat({ foto: ["' OR 1=1"] })).toHaveProperty('foto');
  });
});

describe('format', () => {
  it('mengenali berbagai cara menulis nomor WhatsApp', () => {
    for (const nomor of ['0800-0000-001', '+62 800 0000 001', '8000000001', '628000000001']) {
      expect(rapikanWhatsapp(nomor), nomor).toBe('628000000001');
    }
    for (const salah of ['0812', '031 3981234', 'abc', '08123456789012345', '']) expect(rapikanWhatsapp(salah), salah).toBeNull();
    expect(tulisWhatsapp('628000000001')).toBe('0800-0000-001');
  });

  it('menulis dan membaca harga', () => {
    expect([0, 500, 15000, 1250000].map(rupiah)).toEqual(['Rp0', 'Rp500', 'Rp15.000', 'Rp1.250.000']);
    expect(['Rp15.000', '15000', ' ', 'rp. 1.250.000'].map(bacaHarga)).toEqual([15000, 15000, null, 1250000]);
    expect(['15 ribu', '15.00', '-5', '1,5'].map(bacaHarga)).toEqual([undefined, undefined, undefined, undefined]);
  });

  it('membuat slug yang aman untuk alamat', () => {
    expect(buatSlug('Otak-Otak & Bandeng "Dermaga"')).toBe('otak-otak-dan-bandeng-dermaga');
    expect(buatSlug('🍜')).toBe('usaha');
  });
});
