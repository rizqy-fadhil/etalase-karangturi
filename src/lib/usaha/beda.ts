import { tulisHarga, tulisWhatsapp } from '../format';
import { ringkasJam } from '../waktu';
import type { IsiUsaha, Produk } from './tipe';

export interface Beda {
  judul: string;
  /** Null berarti tidak diisi. */
  sebelum: string | null;
  sesudah: string | null;
  /** ID foto, bila yang berubah adalah foto. */
  foto?: { sebelum: string[]; sesudah: string[] };
}

export const tulisJamBuka = (jam: IsiUsaha['jamBuka']) =>
  ringkasJam(jam)
    .map((baris) => `${baris.hari}: ${baris.jam}`)
    .join('\n') || null;

type KolomTeks = Exclude<keyof IsiUsaha, 'foto' | 'produk'>;
export const KOLOM: Record<KolomTeks, { judul: string; tulis: (isi: IsiUsaha) => string | null }> = {
  nama: { judul: 'Nama usaha', tulis: (isi) => isi.nama },
  namaPemilik: { judul: 'Nama pemilik (tidak tampil di website)', tulis: (isi) => isi.namaPemilik },
  kategori: { judul: 'Kategori', tulis: (isi) => isi.kategori },
  deskripsi: { judul: 'Deskripsi', tulis: (isi) => isi.deskripsi },
  alamat: { judul: 'Alamat', tulis: (isi) => isi.alamat },
  titikMaps: { judul: 'Titik Google Maps', tulis: (isi) => isi.titikMaps },
  jamBuka: { judul: 'Jam buka', tulis: (isi) => tulisJamBuka(isi.jamBuka) },
  metodeBayar: { judul: 'Metode bayar', tulis: (isi) => isi.metodeBayar.join(', ') || null },
  whatsapp: { judul: 'WhatsApp', tulis: (isi) => tulisWhatsapp(isi.whatsapp) },
  instagram: { judul: 'Instagram', tulis: (isi) => isi.instagram },
  tiktok: { judul: 'TikTok', tulis: (isi) => isi.tiktok },
};
export const URUTAN_KOLOM = Object.keys(KOLOM) as KolomTeks[];

export const sama = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const kunci = (produk: Produk) => produk.nama.toLowerCase();

function bedaProduk(lama: Produk[], baru: Produk[]): Beda[] {
  const sisaLama = new Map<number, Produk>(lama.entries());
  const pasangan = new Map<number, Produk>();
  const pasangkan = (cocok: (produk: Produk, i: number) => number | undefined) =>
    baru.forEach((produk, i) => {
      if (pasangan.has(i)) return;
      const j = cocok(produk, i);
      if (j === undefined) return;
      pasangan.set(i, sisaLama.get(j)!);
      sisaLama.delete(j);
    });
  // Nama yang sama dipasangkan dulu. Sisanya di posisi yang sama dianggap ganti nama.
  pasangkan((produk) => [...sisaLama].find(([, l]) => kunci(l) === kunci(produk))?.[0]);
  pasangkan((_, i) => (sisaLama.has(i) ? i : undefined));

  const hasil: Beda[] = [];
  baru.forEach((produk, i) => {
    const asal = pasangan.get(i);
    if (!asal) {
      hasil.push({ judul: `Produk baru: ${produk.nama}`, sebelum: null, sesudah: tulisHarga(produk) });
      return;
    }
    if (asal.nama !== produk.nama) {
      hasil.push({ judul: 'Nama produk', sebelum: asal.nama, sesudah: produk.nama });
    }
    if (tulisHarga(asal) !== tulisHarga(produk)) {
      hasil.push({ judul: `Harga ${produk.nama}`, sebelum: tulisHarga(asal), sesudah: tulisHarga(produk) });
    }
    if (asal.fotoId !== produk.fotoId) {
      const tulis = (id: string | null) => (id ? 'Ada foto' : null);
      hasil.push({
        judul: `Foto ${produk.nama}`,
        sebelum: tulis(asal.fotoId),
        sesudah: tulis(produk.fotoId),
        foto: { sebelum: asal.fotoId ? [asal.fotoId] : [], sesudah: produk.fotoId ? [produk.fotoId] : [] },
      });
    }
  });
  for (const produk of sisaLama.values()) {
    hasil.push({ judul: `Produk dihapus: ${produk.nama}`, sebelum: tulisHarga(produk), sesudah: null });
  }
  if (!hasil.length && !sama(lama, baru)) {
    const urut = (daftar: Produk[]) => daftar.map((produk) => produk.nama).join('\n');
    hasil.push({ judul: 'Urutan produk', sebelum: urut(lama), sesudah: urut(baru) });
  }
  return hasil;
}

/** Hanya memuat isian yang berubah. */
export function bedaIsi(lama: IsiUsaha, baru: IsiUsaha): Beda[] {
  const hasil: Beda[] = [];
  for (const nama of URUTAN_KOLOM) {
    if (sama(lama[nama], baru[nama])) continue;
    const { judul, tulis } = KOLOM[nama];
    hasil.push({ judul, sebelum: tulis(lama), sesudah: tulis(baru) });
  }
  hasil.push(...bedaProduk(lama.produk, baru.produk));
  if (!sama(lama.foto, baru.foto)) {
    hasil.push({
      judul: 'Foto usaha',
      sebelum: `${lama.foto.length} foto`,
      sesudah: `${baru.foto.length} foto`,
      foto: { sebelum: lama.foto, sesudah: baru.foto },
    });
  }
  return hasil;
}

/**
 * Menerapkan perubahan mitra pada data terbaru. Isian yang tidak disentuh mitra mengikuti
 * data sekarang, supaya perubahan admin di tengah jalan tidak hilang.
 */
export function gabungIsi(kini: IsiUsaha, dasar: IsiUsaha, baru: IsiUsaha): IsiUsaha {
  const hasil: Record<string, unknown> = { ...kini };
  for (const nama of Object.keys(kini) as (keyof IsiUsaha)[]) {
    if (!sama(dasar[nama], baru[nama])) hasil[nama] = baru[nama];
  }
  return hasil as unknown as IsiUsaha;
}

/** Misalnya "Pendaftaran baru", "Ubah jam buka", atau "Ubah 3 isian". */
export function ringkasPengajuan(pengajuan: { isi: IsiUsaha; dasar: IsiUsaha | null }) {
  if (!pengajuan.dasar) return 'Pendaftaran baru';
  const beda = bedaIsi(pengajuan.dasar, pengajuan.isi);
  return beda.length === 1 ? `Ubah ${beda[0].judul.toLowerCase()}` : `Ubah ${beda.length} isian`;
}
