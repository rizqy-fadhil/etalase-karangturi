import { rupiah, tulisWhatsapp } from '../format';
import { bacaCsv, lepasPengaman, tulisCsv } from '../csv';
import { bacaSelJam, tulisSelJam } from './jam';
import type { IsiUsaha } from './tipe';
import { bacaHarga } from './validasi';

export const KOLOM_CSV = [
  'ID', 'Alamat halaman', 'Status', 'Nama usaha', 'Nama pemilik', 'Kategori', 'Alamat', 'WhatsApp',
  'Persetujuan', 'Deskripsi', 'Jam buka', 'Metode bayar', 'Titik Maps', 'Instagram', 'TikTok',
  'Catatan pengurus', 'Produk', 'Harga', 'Satuan',
] as const;
type Kolom = (typeof KOLOM_CSV)[number];
const WAJIB: Kolom[] = ['Nama usaha', 'Nama pemilik', 'Kategori', 'Alamat', 'WhatsApp', 'Produk', 'Harga'];

interface UsahaEkspor {
  id: string;
  slug: string;
  status: string;
  persetujuanPada: string;
  catatanAdmin: string | null;
  isi: IsiUsaha;
}

/** Satu baris per produk. Baris produk kedua dan seterusnya mengosongkan kolom usaha. */
export function eksporCsv(daftar: UsahaEkspor[]) {
  const baris: string[][] = [[...KOLOM_CSV]];
  for (const { id, slug, status, persetujuanPada, catatanAdmin, isi } of daftar) {
    const usaha = [
      id, slug, status, isi.nama, isi.namaPemilik, isi.kategori, isi.alamat, tulisWhatsapp(isi.whatsapp),
      persetujuanPada, isi.deskripsi ?? '', tulisSelJam(isi.jamBuka), isi.metodeBayar.join(', '),
      isi.titikMaps ?? '', isi.instagram ?? '', isi.tiktok ?? '', catatanAdmin ?? '',
    ];
    isi.produk.forEach((produk, i) =>
      baris.push([
        ...(i ? usaha.map(() => '') : usaha),
        produk.nama,
        produk.harga === null ? '' : rupiah(produk.harga),
        produk.satuan ?? '',
      ]),
    );
  }
  return tulisCsv(baris);
}

export const templatCsv = () =>
  tulisCsv([
    [...KOLOM_CSV],
    ['', '', '', 'CONTOH Krawu Pojok (baris CONTOH dilewati)', 'Nama lengkap', 'Makanan', 'RT 02/RW 01, Karangturi',
      '0812-3456-7890', 'Ya', 'Nasi krawu bungkus daun', 'Senin sampai Jumat 05.30-11.00; Sabtu 05.30-09.00',
      'Tunai, QRIS', '', 'nama.akun', '', '', 'Nasi krawu biasa', 'Rp15.000', 'bungkus'],
    ['', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', 'Nasi krawu komplet', 'Rp22.000', ''],
  ]);

/** Satu usaha dari spreadsheet, belum diperiksa. */
export interface UsahaImpor {
  baris: number;
  id: string;
  slug: string;
  setuju: string;
  catatanAdmin: string;
  isi: Record<string, unknown>;
}

export type HasilBaca = { usaha: UsahaImpor[] } | { galat: string };

export function bacaSpreadsheet(teks: string): HasilBaca {
  const semua = bacaCsv(teks);
  const awal = semua.findIndex((baris) => baris.some((sel) => sel.trim().toLowerCase() === 'nama usaha'));
  if (awal < 0) return { galat: 'Judul kolom "Nama usaha" tidak ditemukan. Pakai templat dari halaman ini.' };
  const posisi = new Map(semua[awal].map((nama, i) => [nama.trim().toLowerCase(), i]));
  const hilang = WAJIB.filter((nama) => !posisi.has(nama.toLowerCase()));
  if (hilang.length) return { galat: `Kolom ini tidak ditemukan: ${hilang.join(', ')}.` };

  const usaha: UsahaImpor[] = [];
  let produk: Record<string, unknown>[] | null = null;
  for (let i = awal + 1; i < semua.length; i++) {
    const sel = (nama: Kolom) => lepasPengaman((semua[i][posisi.get(nama.toLowerCase()) ?? -1] ?? '').trim());
    if (semua[i].every((isi) => !isi.trim())) continue;
    const nama = sel('Nama usaha');
    if (/^contoh\b/i.test(nama)) {
      produk = [];
      continue;
    }
    if (nama || !produk) {
      produk = [];
      usaha.push({
        baris: i + 1,
        id: sel('ID'),
        slug: sel('Alamat halaman'),
        setuju: sel('Persetujuan'),
        catatanAdmin: sel('Catatan pengurus'),
        isi: {
          nama,
          namaPemilik: sel('Nama pemilik'),
          kategori: sel('Kategori').replace(/^./, (huruf) => huruf.toUpperCase()),
          alamat: sel('Alamat'),
          // Excel kadang membuang angka 0 di depan. rapikanWhatsapp menerima 812 maupun 0812.
          whatsapp: sel('WhatsApp'),
          deskripsi: sel('Deskripsi'),
          // Tulisan yang tidak dikenali dibuat salah supaya dilaporkan, bukan diam-diam dikosongkan.
          jamBuka: bacaSelJam(sel('Jam buka')) === undefined ? ['salah'] : bacaSelJam(sel('Jam buka')),
          metodeBayar: sel('Metode bayar')
            .split(/[,;]/)
            .map((satu) => satu.trim().toLowerCase())
            .map((satu) => (satu === 'qris' ? 'QRIS' : satu.replace(/^./, (huruf) => huruf.toUpperCase()))),
          titikMaps: sel('Titik Maps'),
          instagram: sel('Instagram'),
          tiktok: sel('TikTok'),
          produk,
        },
      });
    }
    if (sel('Produk') || sel('Harga')) {
      produk.push({ nama: sel('Produk'), harga: bacaHarga(sel('Harga')) ?? (sel('Harga') || null), satuan: sel('Satuan') });
    }
  }
  return { usaha };
}
