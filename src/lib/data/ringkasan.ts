import type { Kategori } from '../konstanta';
import { KATEGORI } from '../konstanta';
import { tujuhHari } from '../waktu';
import type { BarisRiwayat } from './riwayat';
import type { Db } from './umum';
import { KURANG, type Kurang } from './usaha';

/** Angka-angka untuk halaman Ringkasan. Semuanya dihitung database dalam satu kali bolak-balik. */
export async function bacaRingkasan(db: Db, waktu = new Date()) {
  const daftarKurang = Object.keys(KURANG) as Kurang[];
  const pekan = tujuhHari(waktu);
  const [usaha, kategori, mulai, riwayat] = await db.batch([
    db.prepare(
      `SELECT count(*) FILTER (WHERE status = 'tayang') AS tayang, count(*) AS semua,
      ${daftarKurang.map((nama) => `count(*) FILTER (WHERE ${KURANG[nama].syarat}) AS ${nama}`).join(', ')} FROM usaha`,
    ),
    db.prepare("SELECT kategori, count(*) AS jumlah FROM usaha WHERE status = 'tayang' GROUP BY kategori"),
    // Dihitung dari pertama kali tayang, jadi usaha yang sempat disembunyikan tidak terhitung dua kali.
    db
      .prepare(
        `SELECT hari, count(*) AS jumlah FROM (
          SELECT date(min(waktu), '+7 hours') AS hari FROM riwayat
          WHERE usaha_id IS NOT NULL AND tindakan IN ('tambah', 'setujui_pendaftaran', 'tayangkan') GROUP BY usaha_id
        ) WHERE hari >= ? GROUP BY hari`,
      )
      .bind(pekan[0].tanggal),
    db.prepare('SELECT id, pelaku, tindakan, judul, usaha_id AS usahaId, waktu FROM riwayat ORDER BY id DESC LIMIT 4'),
  ]);
  const { tayang, semua, ...kurang } = usaha.results[0] as Record<string, number>;
  const perKategori = new Map((kategori.results as { kategori: Kategori; jumlah: number }[]).map((b) => [b.kategori, b.jumlah]));
  const perHari = new Map((mulai.results as { hari: string; jumlah: number }[]).map((b) => [b.hari, b.jumlah]));
  return {
    tayang,
    disembunyikan: semua - tayang,
    kategori: KATEGORI.map((nama) => ({ nama, jumlah: perKategori.get(nama) ?? 0 })).sort((a, b) => b.jumlah - a.jumlah),
    mulaiTayang: pekan.map(({ tanggal, hari }) => ({ hari, jumlah: perHari.get(tanggal) ?? 0 })),
    kurang: daftarKurang
      .map((nama) => ({ nama, judul: KURANG[nama].judul, jumlah: kurang[nama] }))
      .filter(({ jumlah }) => jumlah > 0),
    riwayat: riwayat.results as unknown as Omit<BarisRiwayat, 'sebelum' | 'sesudah'>[],
  };
}
