import type { JenisFoto, UntukFoto } from '../foto';
import { idBaru, kini, type Db } from './umum';

const TERPAKAI = `EXISTS (SELECT 1 FROM usaha_foto WHERE foto_id = foto.id)
  OR EXISTS (SELECT 1 FROM produk WHERE foto_id = foto.id)
  OR EXISTS (SELECT 1 FROM pengajuan_foto WHERE foto_id = foto.id)`;

export interface FotoBaru {
  jenis: JenisFoto;
  untuk: UntukFoto;
  besar: string;
  kecil: string;
}

export async function simpanFoto(db: Db, foto: FotoBaru) {
  const id = idBaru();
  const kemarin = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  await db.batch([
    // Foto dari formulir yang tidak jadi dikirim dibersihkan sedikit demi sedikit.
    db
      .prepare(
        `DELETE FROM foto WHERE id IN (
          SELECT id FROM foto WHERE dibuat_pada < ? AND NOT (${TERPAKAI}) LIMIT 10)`,
      )
      .bind(kemarin),
    db
      .prepare('INSERT INTO foto (id, jenis, untuk, besar, kecil, dibuat_pada) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(id, foto.jenis, foto.untuk, foto.besar, foto.kecil, kini()),
  ]);
  return id;
}

/**
 * Foto usaha yang disembunyikan hanya diberikan bila `semua` benar. Foto yang belum dipakai usaha
 * mana pun boleh dibuka, karena ID acaknya hanya diketahui pengunggah dan admin.
 */
export async function ambilFoto(db: Db, id: string, ukuran: 'besar' | 'kecil', semua: boolean) {
  const kolom = ukuran === 'besar' ? 'besar' : 'kecil';
  const tayang = `(EXISTS (SELECT 1 FROM usaha_foto uf JOIN usaha u ON u.id = uf.usaha_id
      WHERE uf.foto_id = foto.id AND u.status = 'tayang')
    OR EXISTS (SELECT 1 FROM produk p JOIN usaha u ON u.id = p.usaha_id
      WHERE p.foto_id = foto.id AND u.status = 'tayang'))`;
  const bebas = `NOT EXISTS (SELECT 1 FROM usaha_foto WHERE foto_id = foto.id)
    AND NOT EXISTS (SELECT 1 FROM produk WHERE foto_id = foto.id)`;
  return db
    .prepare(
      `SELECT jenis, ${kolom} AS isi, ${tayang} AS umum FROM foto
      WHERE id = ? ${semua ? '' : `AND (${tayang} OR ${bebas})`}`,
    )
    .bind(id)
    .first<{ jenis: string; isi: string; umum: number }>();
}

/** Memastikan semua ID foto ada dan dipakai sesuai jenisnya. */
export async function fotoDikenal(db: Db, usaha: string[], produk: string[]) {
  const semua = [...new Set([...usaha, ...produk])];
  if (!semua.length) return true;
  const { results } = await db
    .prepare('SELECT id, untuk FROM foto WHERE id IN (SELECT value FROM json_each(?))')
    .bind(JSON.stringify(semua))
    .all<{ id: string; untuk: string }>();
  const jenis = new Map(results.map((baris) => [baris.id, baris.untuk]));
  return usaha.every((id) => jenis.get(id) === 'usaha') && produk.every((id) => jenis.has(id));
}
