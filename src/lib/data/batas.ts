import { kini, sha256, type Db } from './umum';

/**
 * Longgar dengan sengaja: saat pendataan, banyak usaha mendaftar dari satu jaringan yang sama.
 * Admin yang sedang masuk tidak dibatasi.
 */
export const BATAS_KIRIMAN = {
  pengajuan: { jumlah: 20, menit: 60 },
  foto: { jumlah: 300, menit: 60 },
  masuk: { jumlah: 30, menit: 15 },
  /** Percobaan kata sandi untuk satu akun, dari jaringan mana pun. */
  sandi: { jumlah: 20, menit: 15 },
  akun: { jumlah: 30, menit: 60 },
} as const;

/** Mencatat satu kiriman dan mengembalikan false bila batasnya terlewati. */
export async function bolehKirim(
  db: Db,
  jenis: keyof typeof BATAS_KIRIMAN,
  pengirim: string,
  waktu = new Date(),
) {
  const { jumlah, menit } = BATAS_KIRIMAN[jenis];
  const jendela = Math.floor(waktu.getTime() / (menit * 60_000));
  // Alamat jaringan tidak disimpan, hanya hash yang berganti setiap jendela waktu.
  const kunci = await sha256(`${jenis}|${jendela}|${pengirim}`);
  const [, hitung] = await db.batch<{ jumlah: number }>([
    db.prepare('DELETE FROM batas_kiriman WHERE berakhir_pada < ?').bind(kini()),
    db
      .prepare(
        `INSERT INTO batas_kiriman (kunci, jumlah, berakhir_pada) VALUES (?, 1, ?)
        ON CONFLICT (kunci) DO UPDATE SET jumlah = jumlah + 1 RETURNING jumlah`,
      )
      .bind(kunci, new Date((jendela + 1) * menit * 60_000).toISOString()),
  ]);
  return hitung.results[0].jumlah <= jumlah;
}
