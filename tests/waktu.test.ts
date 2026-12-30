import { describe, expect, it } from 'vitest';
import type { JamBuka } from '../src/lib/usaha/tipe';
import { ringkasJam, statusBuka } from '../src/lib/waktu';

// 10 Januari 2027 adalah hari Minggu. WIB = UTC + 7.
const wib = (hari: number, jam: string) => new Date(`2027-01-${10 + hari}T${jam}:00+07:00`);
const setiap = (buka: string, tutup: string): JamBuka => Array(7).fill([buka, tutup]);

describe('statusBuka', () => {
  it('buka tepat di jam buka dan tutup tepat di jam tutup', () => {
    const jam = setiap('05:30', '11:00');
    expect(statusBuka(jam, wib(1, '05:29'))).toEqual({ buka: false, teks: 'Tutup, buka 05.30' });
    expect(statusBuka(jam, wib(1, '05:30'))).toEqual({ buka: true, teks: 'Buka, sampai 11.00' });
    expect(statusBuka(jam, wib(1, '10:59'))?.buka).toBe(true);
    expect(statusBuka(jam, wib(1, '11:00'))).toEqual({ buka: false, teks: 'Tutup, buka besok 05.30' });
  });

  it('memakai WIB walau server memakai UTC', () => {
    // 06.00 WIB hari Senin masih 23.00 UTC hari Minggu.
    const hanyaSenin: JamBuka = [null, ['05:30', '11:00'], null, null, null, null, null];
    expect(statusBuka(hanyaSenin, new Date('2027-01-10T23:00:00Z'))?.buka).toBe(true);
  });

  it('menghitung rentang yang melewati tengah malam milik hari sebelumnya', () => {
    const hanyaSabtu: JamBuka = [null, null, null, null, null, null, ['15:00', '01:00']];
    expect(statusBuka(hanyaSabtu, wib(6, '23:00'))?.buka).toBe(true);
    expect(statusBuka(hanyaSabtu, wib(7, '00:59'))?.buka).toBe(true);
    expect(statusBuka(hanyaSabtu, wib(7, '01:00'))).toEqual({ buka: false, teks: 'Tutup, buka Sabtu 15.00' });
    expect(statusBuka(hanyaSabtu, wib(6, '00:30'))?.buka).toBe(false);
  });

  it('mengenali buka 24 jam', () => {
    expect(statusBuka(setiap('00:00', '00:00'), wib(2, '03:00'))).toEqual({ buka: true, teks: 'Buka 24 jam' });
  });

  it('tidak menampilkan status tanpa jam buka', () => {
    expect(statusBuka(null)).toBeNull();
    expect(statusBuka(Array(7).fill(null))).toBeNull();
  });
});

describe('ringkasJam', () => {
  it('menggabungkan hari dengan jam yang sama', () => {
    expect(ringkasJam(setiap('08:00', '16:00'))).toEqual([{ hari: 'Setiap hari', jam: '08.00 sampai 16.00' }]);
    const jam = [...setiap('08:00', '16:00')];
    jam[0] = null;
    jam[6] = null;
    expect(ringkasJam(jam)).toEqual([
      { hari: 'Senin sampai Jumat', jam: '08.00 sampai 16.00' },
      { hari: 'Sabtu dan Minggu', jam: 'Tutup' },
    ]);
  });
});
