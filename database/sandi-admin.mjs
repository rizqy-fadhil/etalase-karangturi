// Membuat admin pertama, atau kata sandi baru bila semua admin terkunci.
// Lokal:  npm run db:admin -- karangtaruna "Karang Taruna" <ID database> --local
// Uji:    npm run db:admin -- karangtaruna "Karang Taruna" <ID database>
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { sandiAcak, sqlAdmin, sqlAkunSandi } from './sandi.mjs';

const [identitas, nama, database, ...lain] = process.argv.slice(2);
if (!/^[a-z][a-z0-9]{2,29}$/.test(identitas ?? '') || !nama || !database) {
  console.error('Pemakaian: npm run db:admin -- <nama pengguna> "<nama pengurus>" <ID database> [--local]');
  console.error('Nama pengguna: 3 sampai 30 huruf kecil atau angka, diawali huruf, tanpa spasi.');
  process.exit(1);
}
const sandi = sandiAcak();
const akar = fileURLToPath(new URL('../', import.meta.url));
const folder = `${akar}.cloudflare/admin`;
rmSync(folder, { recursive: true, force: true });
mkdirSync(folder, { recursive: true });
try {
  const sql = [
    sqlAdmin({ identitas, nama }),
    ...sqlAkunSandi({ identitas, nama, sandi, sementaraHari: 7 }),
    `INSERT INTO riwayat (pelaku, tindakan, judul, waktu) VALUES ('Lewat laptop', 'sandi_baru', '${nama.replaceAll("'", "''")}', '${new Date().toISOString()}');`,
  ];
  writeFileSync(`${folder}/${Date.now()}.sql`, sql.join('\n'));
  execFileSync('npx', ['cf', 'd1', 'migrations', 'apply', database, '--dir', '.cloudflare/admin', '--table', 'd1_admin', ...lain], {
    cwd: akar,
    stdio: ['ignore', 'ignore', 'inherit'],
    shell: process.platform === 'win32',
  });
} finally {
  rmSync(folder, { recursive: true, force: true });
}
console.log(`Nama pengguna: ${identitas}\nKata sandi sementara: ${sandi}\nBerlaku 7 hari dan wajib diganti saat pertama masuk.`);
