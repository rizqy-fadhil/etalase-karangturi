import type { Db } from './umum';

/** Urutan ini dipakai juga saat memulihkan, supaya tabel yang dirujuk terisi lebih dulu. */
export const TABEL_CADANGAN = [
  'admin', 'pengguna', 'foto', 'usaha', 'usaha_foto', 'produk', 'pengajuan', 'pengajuan_foto', 'tautan_ubah', 'riwayat',
  'tersimpan', 'usaha_akun',
] as const;
export type TabelCadangan = (typeof TABEL_CADANGAN)[number];

/** Foto dibaca sedikit demi sedikit supaya tidak melewati batas memori dan CPU Worker. */
export async function bacaCadangan(db: Db, tabel: TabelCadangan, setelah: number) {
  const jumlah = tabel === 'foto' ? 3 : 200;
  const { results } = await db
    .prepare(`SELECT rowid AS _urutan, * FROM ${tabel} WHERE rowid > ? ORDER BY rowid LIMIT ?`)
    .bind(setelah, jumlah)
    .all<Record<string, unknown> & { _urutan: number }>();
  const lanjut = results.length === jumlah ? results.at(-1)!._urutan : null;
  const baris = results.map((satu) =>
    Object.fromEntries(Object.entries(satu).filter(([kolom]) => kolom !== '_urutan')),
  );
  return { baris, lanjut };
}
