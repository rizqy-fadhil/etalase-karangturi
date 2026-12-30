import { HARI, URUTAN_HARI } from '../konstanta';
import { ringkasJam } from '../waktu';
import type { JamBuka } from './tipe';

/** Menulis jam buka dalam satu sel, misalnya "Senin sampai Jumat 08.00-17.00; Sabtu 08.00-12.00". */
export const tulisSelJam = (jam: JamBuka | null) =>
  ringkasJam(jam)
    .filter((baris) => baris.jam !== 'Tutup')
    .map(({ hari, jam: teks }) => `${hari} ${teks === 'Buka 24 jam' ? '24 jam' : teks.replace(' sampai ', '-')}`)
    .join('; ');

const NAMA = HARI.map((hari) => hari.toLowerCase());
const PISAH_HARI = '(?:sampai|s\\/d|sd|-|–)';
const POLA = new RegExp(
  `^(?:(setiap hari)|([a-z]+)(?:\\s*(dan|${PISAH_HARI})\\s*([a-z]+))?)?\\s*:?\\s*(?:(24 jam)|(\\d{1,2})[.:](\\d{2})\\s*${PISAH_HARI}\\s*(\\d{1,2})[.:](\\d{2}))$`,
);

/** Mengembalikan undefined bila tulisannya tidak dikenali. */
export function bacaSelJam(sel: string): JamBuka | null | undefined {
  if (!sel.trim()) return null;
  const hasil: (readonly [string, string] | null)[] = Array(7).fill(null);
  for (const bagian of sel.toLowerCase().replaceAll("jum'at", 'jumat').split(/[;\n]/)) {
    if (!bagian.trim()) continue;
    const cocok = bagian.trim().match(POLA);
    if (!cocok) return undefined;
    const [, setiap, awal, hubung, akhir, penuh, j1, m1, j2, m2] = cocok;
    let hari: number[] = [...URUTAN_HARI];
    if (!setiap && awal) {
      const mulai = URUTAN_HARI.findIndex((h) => NAMA[h] === awal);
      const selesai = akhir ? URUTAN_HARI.findIndex((h) => NAMA[h] === akhir) : mulai;
      if (mulai < 0 || selesai < 0) return undefined;
      if (hubung === 'dan') hari = [URUTAN_HARI[mulai], URUTAN_HARI[selesai]];
      else if (selesai >= mulai) hari = URUTAN_HARI.slice(mulai, selesai + 1);
      else return undefined;
    }
    const rentang = penuh
      ? (['00:00', '00:00'] as const)
      : ([`${j1.padStart(2, '0')}:${m1}`, `${j2.padStart(2, '0')}:${m2}`] as const);
    for (const h of hari) hasil[h] = rentang;
  }
  return hasil;
}
