import { HARI } from './konstanta';
import type { JamBuka } from './usaha/tipe';

const WIB = 7 * 60 * 60 * 1000;
const SEHARI = 24 * 60;

const menit = (jam: string) => Number(jam.slice(0, 2)) * 60 + Number(jam.slice(3));
export const tulisJam = (jam: string) => jam.replace(':', '.');

function sekarangWib(waktu: Date) {
  const wib = new Date(waktu.getTime() + WIB);
  return { hari: wib.getUTCDay(), menit: wib.getUTCHours() * 60 + wib.getUTCMinutes() };
}

export interface StatusBuka {
  buka: boolean;
  teks: string;
}

/** Status buka menurut jam WIB. Mengembalikan null bila jam buka tidak diisi. */
export function statusBuka(jam: JamBuka | null, waktu = new Date()): StatusBuka | null {
  if (!jam || !jam.some(Boolean)) return null;
  const kini = sekarangWib(waktu);

  // Rentang kemarin diperiksa juga karena bisa melewati tengah malam.
  for (const mundur of [1, 0]) {
    const rentang = jam[(kini.hari - mundur + 7) % 7];
    if (!rentang) continue;
    const mulai = menit(rentang[0]) - mundur * SEHARI;
    let selesai = menit(rentang[1]) - mundur * SEHARI;
    if (selesai <= mulai) selesai += SEHARI;
    if (kini.menit >= mulai && kini.menit < selesai) {
      const sehari = selesai - mulai === SEHARI;
      return { buka: true, teks: sehari ? 'Buka 24 jam' : `Buka, sampai ${tulisJam(rentang[1])}` };
    }
  }

  for (let maju = 0; maju <= 7; maju++) {
    const hari = (kini.hari + maju) % 7;
    const rentang = jam[hari];
    if (!rentang || (maju === 0 && menit(rentang[0]) <= kini.menit)) continue;
    const kapan = maju === 0 ? '' : maju === 1 ? 'besok ' : `${HARI[hari]} `;
    return { buka: false, teks: `Tutup, buka ${kapan}${tulisJam(rentang[0])}` };
  }
  return { buka: false, teks: 'Tutup' };
}

const URUT = [1, 2, 3, 4, 5, 6, 0];

/** Menggabungkan hari berurutan dengan jam yang sama, misalnya "Senin sampai Jumat". */
export function ringkasJam(jam: JamBuka | null): { hari: string; jam: string }[] {
  if (!jam || !jam.some(Boolean)) return [];
  const teks = (hari: number) => {
    const rentang = jam[hari];
    if (!rentang) return 'Tutup';
    if (rentang[0] === rentang[1]) return 'Buka 24 jam';
    return `${tulisJam(rentang[0])} sampai ${tulisJam(rentang[1])}`;
  };
  const kelompok: { mulai: number; akhir: number; jumlah: number; jam: string }[] = [];
  for (const hari of URUT) {
    const terakhir = kelompok.at(-1);
    if (terakhir?.jam === teks(hari)) {
      terakhir.akhir = hari;
      terakhir.jumlah++;
    } else kelompok.push({ mulai: hari, akhir: hari, jumlah: 1, jam: teks(hari) });
  }
  return kelompok.map(({ mulai, akhir, jumlah, jam }) => ({
    hari:
      jumlah === 7
        ? 'Setiap hari'
        : jumlah === 1
          ? HARI[mulai]
          : `${HARI[mulai]} ${jumlah === 2 ? 'dan' : 'sampai'} ${HARI[akhir]}`,
    jam,
  }));
}

const tanggal = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Asia/Jakarta',
});
const tanggalJam = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Jakarta',
});

/** Misalnya "5 menit lalu", "2 jam lalu", "kemarin", lalu tanggal. */
export function tulisLalu(iso: string, waktu = new Date()) {
  const lewat = Math.floor((waktu.getTime() - Date.parse(iso)) / 60_000);
  if (lewat < 1) return 'baru saja';
  if (lewat < 60) return `${lewat} menit lalu`;
  if (lewat < SEHARI) return `${Math.floor(lewat / 60)} jam lalu`;
  if (lewat < 2 * SEHARI) return 'kemarin';
  return tulisTanggal(iso);
}

export const tulisTanggal = (iso: string) => tanggal.format(new Date(iso));
export const tulisWaktu = (iso: string) => `${tanggalJam.format(new Date(iso))} WIB`;
