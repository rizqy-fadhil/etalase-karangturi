import { readdirSync, readFileSync } from 'node:fs';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';

/** Tiruan D1 di atas SQLite bawaan Node. Cukup untuk menguji kueri dan transaksi. */
export function dbUji(): D1Database {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec('PRAGMA foreign_keys = ON');
  const folder = new URL('../../database/migrations/', import.meta.url);
  for (const nama of readdirSync(folder).filter((n) => n.endsWith('.sql')).sort()) {
    sqlite.exec(readFileSync(new URL(nama, folder), 'utf8'));
  }

  const siapkan = (sql: string, nilai: unknown[] = []) => {
    const jalankan = () => {
      const perintah = sqlite.prepare(sql);
      if (perintah.columns().length) {
        const results = perintah.all(...(nilai as SQLInputValue[])).map((baris) => ({ ...baris }));
        return { results, success: true, meta: { changes: 0 } };
      }
      const { changes } = perintah.run(...(nilai as SQLInputValue[]));
      return { results: [], success: true, meta: { changes: Number(changes) } };
    };
    return {
      bind: (...baru: unknown[]) => siapkan(sql, baru),
      first: async () => jalankan().results[0] ?? null,
      all: async () => jalankan(),
      run: async () => jalankan(),
      jalankan,
    };
  };

  return {
    prepare: (sql: string) => siapkan(sql),
    batch: async (perintah: { jalankan: () => unknown }[]) => {
      sqlite.exec('BEGIN');
      try {
        const hasil = perintah.map((satu) => satu.jalankan());
        sqlite.exec('COMMIT');
        return hasil;
      } catch (sebab) {
        sqlite.exec('ROLLBACK');
        throw sebab;
      }
    },
  } as unknown as D1Database;
}

export const WAKTU = '2027-01-10T00:00:00.000Z';

export async function isiFoto(db: D1Database, id: string, untuk: 'usaha' | 'produk' = 'usaha') {
  await db
    .prepare("INSERT INTO foto VALUES (?, 'image/jpeg', ?, 'AAAA', 'BBBB', ?)")
    .bind(id, untuk, new Date().toISOString())
    .run();
  return id;
}
export const idFoto = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
