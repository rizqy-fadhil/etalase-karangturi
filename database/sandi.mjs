// Membuat akun berkata sandi dari laptop. Cara hitungnya harus sama dengan src/lib/sandi.ts dan
// src/lib/data/sandi.ts, dan dijaga oleh tests/sandi.test.ts.
import { createHash, pbkdf2Sync, randomInt, randomUUID } from 'node:crypto';

const q = (nilai) => (nilai === null ? 'NULL' : `'${String(nilai).replaceAll("'", "''")}'`);

export const turunkan = (sandi, identitas) =>
  pbkdf2Sync(sandi.normalize('NFKC'), `etalase-karangturi|${identitas}`, 600_000, 32, 'sha256').toString('base64url');

export function sandiAcak() {
  const huruf = 'abcdefghijkmnpqrstuvwxyz';
  const kata = () => Array.from({ length: 5 }, () => huruf[randomInt(huruf.length)]).join('');
  return `${kata()}-${kata()}-${randomInt(1000, 10_000)}`;
}

/** Perintah SQL untuk membuat akun, atau mengganti kata sandinya bila sudah ada. */
export function sqlAkunSandi({ identitas, nama, sandi, sementaraHari }) {
  const kini = new Date().toISOString();
  const sampai = sementaraHari ? new Date(Date.now() + sementaraHari * 86_400_000).toISOString() : null;
  const hash = createHash('sha256').update(turunkan(sandi, identitas)).digest('hex');
  const kunci = q(`sandi:${identitas}`);
  return [
    `INSERT INTO pengguna (id, kunci, identitas, nama, dibuat_pada) VALUES (${q(randomUUID())}, ${kunci}, ${q(identitas)}, ${q(nama)}, ${q(kini)}) ON CONFLICT (kunci) DO NOTHING;`,
    `INSERT INTO sandi (pengguna_id, hash, sementara_sampai, diubah_pada) SELECT id, ${q(hash)}, ${q(sampai)}, ${q(kini)} FROM pengguna WHERE kunci = ${kunci} ON CONFLICT (pengguna_id) DO UPDATE SET hash = excluded.hash, sementara_sampai = excluded.sementara_sampai, diubah_pada = excluded.diubah_pada;`,
    `DELETE FROM sesi WHERE pengguna_id = (SELECT id FROM pengguna WHERE kunci = ${kunci});`,
  ];
}

export const sqlAdmin = ({ identitas, nama }) =>
  `INSERT INTO admin (id, identitas, nama, dibuat_pada) VALUES (${q(randomUUID())}, ${q(identitas)}, ${q(nama)}, ${q(new Date().toISOString())}) ON CONFLICT (identitas) DO UPDATE SET aktif = 1;`;
