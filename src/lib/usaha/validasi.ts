import { BATAS, KATEGORI, METODE_BAYAR } from '../konstanta';
import { rapikanWhatsapp } from '../format';
import type { IsiUsaha, JamBuka, Produk } from './tipe';

/** Kunci adalah nama kolom, misalnya "whatsapp" atau "produk.2.harga". */
export type Galat = Record<string, string>;
export type HasilPeriksa = { sah: true; isi: IsiUsaha } | { sah: false; galat: Galat };

const POLA_ID = /^[0-9a-f-]{36}$/;
const POLA_JAM = /^([01]\d|2[0-3]):[0-5]\d$/;
const HOST_MAPS = /^(maps\.app\.goo\.gl|goo\.gl|maps\.google\.(com|co\.id)|(www\.)?google\.(com|co\.id))$/;

const objek = (nilai: unknown): Record<string, unknown> =>
  nilai && typeof nilai === 'object' && !Array.isArray(nilai)
    ? (nilai as Record<string, unknown>)
    : {};

const teks = (nilai: unknown) =>
  typeof nilai === 'string' ? nilai.normalize('NFC').replace(/\s+/g, ' ').trim() : '';

/**
 * Memeriksa dan merapikan isian usaha. Dipakai di HP dan diulang di server,
 * jadi aturan formulir mitra, panel admin, dan impor selalu sama.
 */
export function periksaIsi(mentah: unknown, pilihan: { tanpaFoto?: boolean } = {}): HasilPeriksa {
  const data = objek(mentah);
  const galat: Galat = {};

  const wajib = (kunci: string, pesan: string, batas: number) => {
    const nilai = teks(data[kunci]);
    if (!nilai) galat[kunci] = pesan;
    else if (nilai.length > batas) galat[kunci] = `Paling banyak ${batas} huruf.`;
    return nilai;
  };

  const nama = wajib('nama', 'Isi nama usaha.', BATAS.nama);
  const namaPemilik = wajib('namaPemilik', 'Isi nama pemilik.', BATAS.nama);
  const alamat = wajib('alamat', 'Isi alamat, minimal RT/RW.', BATAS.alamat);

  const kategori = KATEGORI.find((pilihan) => pilihan === data.kategori);
  if (!kategori) galat.kategori = 'Pilih satu kategori.';

  const whatsapp = rapikanWhatsapp(teks(data.whatsapp));
  if (!whatsapp) {
    galat.whatsapp = teks(data.whatsapp)
      ? 'Nomor WhatsApp belum lengkap. Contoh: 0812 3456 7890.'
      : 'Isi nomor WhatsApp.';
  }

  const deskripsi = teks(data.deskripsi) || null;
  if (deskripsi && deskripsi.length > BATAS.deskripsi) {
    galat.deskripsi = `Paling banyak ${BATAS.deskripsi} huruf.`;
  }

  const metodeBayar = METODE_BAYAR.filter(
    (metode) => Array.isArray(data.metodeBayar) && data.metodeBayar.includes(metode),
  );

  const foto = Array.isArray(data.foto) ? [...new Set(data.foto)] : [];
  if (!foto.length && !pilihan.tanpaFoto) galat.foto = 'Tambahkan minimal satu foto usaha.';
  else if (foto.length > BATAS.fotoUsaha) galat.foto = `Paling banyak ${BATAS.fotoUsaha} foto usaha.`;
  else if (!foto.every((id) => typeof id === 'string' && POLA_ID.test(id))) {
    galat.foto = 'Foto tidak dikenali. Unggah lagi.';
  }

  const isi = {
    nama,
    kategori,
    alamat,
    whatsapp,
    deskripsi,
    jamBuka: periksaJam(data.jamBuka, galat),
    metodeBayar,
    titikMaps: periksaMaps(teks(data.titikMaps), galat),
    instagram: periksaAkun('instagram', teks(data.instagram), galat),
    tiktok: periksaAkun('tiktok', teks(data.tiktok), galat),
    namaPemilik,
    foto,
    produk: periksaProduk(data.produk, galat),
  };
  return Object.keys(galat).length ? { sah: false, galat } : { sah: true, isi: isi as IsiUsaha };
}

function periksaJam(nilai: unknown, galat: Galat): JamBuka | null {
  if (!Array.isArray(nilai) || !nilai.some(Boolean)) return null;
  const jam = Array.from({ length: 7 }, (_, hari) => {
    const rentang: unknown = nilai[hari];
    if (!rentang) return null;
    if (Array.isArray(rentang) && rentang.length === 2) {
      const [buka, tutup] = rentang as unknown[];
      if (typeof buka === 'string' && typeof tutup === 'string') {
        if (POLA_JAM.test(buka) && POLA_JAM.test(tutup)) return [buka, tutup] as const;
      }
    }
    galat[`jamBuka.${hari}`] = 'Isi jam buka dan jam tutup.';
    return null;
  });
  return jam;
}

function periksaMaps(nilai: string, galat: Galat): string | null {
  if (!nilai) return null;
  // Tombol bagikan di Google Maps sering menyertakan nama tempat sebelum tautannya.
  const alamat = nilai.match(/https?:\/\/\S+/)?.[0] ?? '';
  try {
    const url = new URL(alamat);
    const benar =
      HOST_MAPS.test(url.hostname) &&
      (!/^(www\.)?google\./.test(url.hostname) || url.pathname.startsWith('/maps')) &&
      (url.hostname !== 'goo.gl' || url.pathname.startsWith('/maps'));
    if (benar && alamat.length <= 500) {
      url.protocol = 'https:';
      return url.href;
    }
  } catch {
    // Jatuh ke pesan galat di bawah.
  }
  galat.titikMaps = 'Tempel tautan dari tombol Bagikan di Google Maps.';
  return null;
}

function periksaAkun(kunci: 'instagram' | 'tiktok', nilai: string, galat: Galat): string | null {
  if (!nilai) return null;
  const akun = nilai
    .replace(new RegExp(`^(https?://)?(www\\.)?${kunci}\\.com/`, 'i'), '')
    .replace(/[/?].*$/, '')
    .replace(/^@/, '');
  if (/^(?=.*[a-z0-9_])[a-z0-9._]{1,30}$/i.test(akun)) return akun.toLowerCase();
  galat[kunci] = 'Isi nama akun saja, misalnya krawu.pojok.';
  return null;
}

function periksaProduk(nilai: unknown, galat: Galat): Produk[] {
  const daftar = Array.isArray(nilai) ? nilai : [];
  if (!daftar.length) galat.produk = 'Tambahkan minimal satu produk.';
  if (daftar.length > BATAS.produk) {
    galat.produk = `Paling banyak ${BATAS.produk} produk.`;
    return [];
  }
  return daftar.map((mentah, i) => {
    const data = objek(mentah);
    const nama = teks(data.nama);
    if (!nama) galat[`produk.${i}.nama`] = 'Isi nama produk.';
    else if (nama.length > BATAS.namaProduk) {
      galat[`produk.${i}.nama`] = `Paling banyak ${BATAS.namaProduk} huruf.`;
    }
    const harga = data.harga === null || data.harga === undefined ? null : data.harga;
    if (harga !== null && !(Number.isSafeInteger(harga) && Number(harga) >= 0 && Number(harga) <= BATAS.harga)) {
      galat[`produk.${i}.harga`] = 'Isi harga dengan angka saja, misalnya 15000.';
    }
    const satuan = teks(data.satuan) || null;
    if (satuan && satuan.length > BATAS.satuan) {
      galat[`produk.${i}.satuan`] = `Paling banyak ${BATAS.satuan} huruf.`;
    }
    const fotoId = data.fotoId ?? null;
    if (fotoId !== null && !(typeof fotoId === 'string' && POLA_ID.test(fotoId))) {
      galat[`produk.${i}.fotoId`] = 'Foto tidak dikenali. Unggah lagi.';
    }
    return { nama, harga, satuan, fotoId } as Produk;
  });
}

/** Membaca harga yang diketik bebas: "Rp15.000", "15000", atau "15 ribu" (ditolak). Kosong berarti null. */
export function bacaHarga(nilai: string): number | null | undefined {
  const bersih = nilai.replace(/^\s*rp\.?/i, '').replace(/\s/g, '');
  if (!bersih) return null;
  if (!/^(\d+|\d{1,3}(\.\d{3})+)$/.test(bersih)) return undefined;
  return Number(bersih.replaceAll('.', ''));
}

/** Daftar foto usaha dan foto produk, untuk diperiksa ke database. */
export const fotoIsi = (isi: IsiUsaha): [usaha: string[], produk: string[]] => [
  isi.foto,
  isi.produk.flatMap((produk) => produk.fotoId ?? []),
];
