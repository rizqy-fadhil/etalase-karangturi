// Mengisi database KOSONG dari berkas cadangan panel admin.
// Lokal:  npm run db:pulihkan -- cadangan.json <ID database> --local
// Uji:    npm run db:pulihkan -- cadangan.json <ID database>
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const [berkas, database, ...lain] = process.argv.slice(2);
if (!berkas || !database) {
  console.error('Pemakaian: npm run db:pulihkan -- <berkas cadangan> <ID database> [--local]');
  process.exit(1);
}
const cadangan = JSON.parse(readFileSync(resolve(process.env.INIT_CWD ?? '.', berkas), 'utf8'));
if (cadangan.versi !== 1) throw new Error('Berkas ini bukan cadangan Etalase yang dikenali.');

const TABEL = ['admin', 'pengguna', 'foto', 'usaha', 'usaha_foto', 'produk', 'pengajuan', 'pengajuan_foto', 'tautan_ubah', 'riwayat', 'tersimpan', 'usaha_akun'];
// D1 membatasi satu perintah sampai 100 KB, jadi isi foto disambung sedikit demi sedikit.
const POTONG = 80_000;
const q = (nilai) =>
  nilai === null || nilai === undefined ? 'NULL' : typeof nilai === 'number' ? String(nilai) : `'${String(nilai).replaceAll("'", "''")}'`;

const sql = [];
for (const tabel of TABEL) {
  for (const baris of cadangan.tabel[tabel] ?? []) {
    const kolom = Object.keys(baris);
    if (!kolom.every((nama) => /^[a-z_]+$/.test(nama))) throw new Error(`Kolom ${tabel} tidak dikenal.`);
    const sambungan = [];
    const nilai = kolom.map((nama) => {
      const isi = baris[nama];
      if (tabel !== 'foto' || typeof isi !== 'string' || isi.length <= POTONG) return q(isi);
      for (let i = POTONG; i < isi.length; i += POTONG) {
        sambungan.push(`UPDATE foto SET ${nama} = ${nama} || ${q(isi.slice(i, i + POTONG))} WHERE id = ${q(baris.id)};`);
      }
      return q(isi.slice(0, POTONG));
    });
    sql.push(`INSERT INTO ${tabel} (${kolom.join(', ')}) VALUES (${nilai.join(', ')});`, ...sambungan);
  }
}

const akar = fileURLToPath(new URL('../', import.meta.url));
const folder = `${akar}.cloudflare/pulihkan`;
rmSync(folder, { recursive: true, force: true });
mkdirSync(folder, { recursive: true });
const waktu = Date.now();
let nomor = 0;
let isi = '';
const tulis = () => {
  if (isi) writeFileSync(`${folder}/${waktu}_${String(nomor++).padStart(4, '0')}.sql`, isi);
  isi = '';
};
for (const satu of sql) {
  if (isi.length + satu.length > 1_000_000) tulis();
  isi += `${satu}\n`;
}
tulis();

const jalankan = (dir, ...tambahan) =>
  execFileSync('npx', ['cf', 'd1', 'migrations', 'apply', database, '--dir', dir, ...tambahan, ...lain], {
    cwd: akar,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
jalankan('database/migrations');
jalankan('.cloudflare/pulihkan', '--table', 'd1_pulihkan');
rmSync(folder, { recursive: true, force: true });
for (const tabel of TABEL) console.log(`${tabel}: ${cadangan.tabel[tabel]?.length ?? 0} baris`);
