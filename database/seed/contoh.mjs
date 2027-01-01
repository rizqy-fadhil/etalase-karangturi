// Mengisi database LOKAL dengan usaha fiktif. Jalankan: npm run db:seed
// Dengan isi panel pengurus yang ramai untuk dilihat-lihat: npm run db:contoh
// Dengan usaha sungguhan di sekitar Jalan Usman Sadar, dari internet: npm run db:nyata
// Nomor memakai awalan 62800 (nomor bebas pulsa), jadi bukan nomor HP siapa pun.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { sqlAdmin, sqlAkunSandi } from '../sandi.mjs';

const DB_LOKAL = '00000000-0000-4000-8000-000000000001';
const akar = fileURLToPath(new URL('../../', import.meta.url));
const foto = (nama) => readFileSync(`${akar}database/seed/foto/${nama}.webp`).toString('base64');
const setiap = (buka, tutup) => Array(7).fill([buka, tutup]);
const kecuali = (hari, jam) => jam.map((rentang, i) => (i === hari ? null : rentang));

// Produk: [nama, harga, nama foto atau null, satuan]
const USAHA = [
  { slug: 'krawu-pojok', nama: 'Krawu Pojok', kategori: 'Makanan', alamat: 'RT 02/RW 01, Karangturi',
    deskripsi: 'Nasi krawu dengan tiga macam serundeng, dibungkus daun pisang. Bisa pesan untuk acara.',
    jam: setiap('05:30', '11:00'), bayar: ['Tunai', 'QRIS'], ig: 'krawu.pojok.contoh', foto: ['nasi-krawu', 'otak-otak-bandeng'],
    produk: [['Nasi krawu biasa', 15000, 'nasi-krawu'], ['Nasi krawu komplet', 22000], ['Otak-otak bandeng', 12000, 'otak-otak-bandeng', 'potong'],
      ['Es siwalan', 8000, 'es-siwalan'], ['Es kopi susu', 10000, 'es-kopi-susu'], ['Rempeyek kacang', 12000, 'rempeyek'], ['Pudak', 5000, 'pudak'],
      ['Paket acara, minimal 20 bungkus', 14000, null, 'bungkus']] },
  { slug: 'kopi-gang-tiga', nama: 'Kopi Gang Tiga', kategori: 'Minuman', alamat: 'RT 04/RW 01, Karangturi',
    deskripsi: 'Kopi susu gula aren dan minuman dingin.', jam: setiap('15:00', '01:00'), bayar: ['Tunai', 'QRIS'], foto: ['es-kopi-susu'],
    produk: [['Es kopi susu', 10000, 'es-kopi-susu'], ['Kopi tubruk', 5000], ['Es siwalan', 8000, 'es-siwalan'], ['Teh hangat', 3000]] },
  { slug: 'pudak-pawon', nama: 'Pudak Pawon', kategori: 'Oleh-oleh', alamat: 'RT 01/RW 02, Karangturi',
    deskripsi: 'Pudak, jubung, dan ayas buatan rumah.', jam: kecuali(0, setiap('08:00', '17:00')), bayar: ['Tunai', 'Transfer'], foto: ['pudak'],
    produk: [['Pudak putih', 5000, 'pudak'], ['Pudak pandan', 6000], ['Jubung', 4000], ['Paket oleh-oleh', 50000, 'pudak', 'kotak']] },
  { slug: 'otak-otak-dermaga', nama: 'Otak-Otak Dermaga', kategori: 'Makanan', alamat: 'RT 03/RW 02, Karangturi',
    deskripsi: null, jam: setiap('09:00', '20:00'), bayar: ['Tunai'], foto: ['otak-otak-bandeng'],
    produk: [['Otak-otak bandeng utuh', 65000, 'otak-otak-bandeng', 'ekor'], ['Bandeng asap', 45000, 'ikan-asap', 'ekor'], ['Bandeng presto', null]] },
  { slug: 'es-siwalan-segar', nama: 'Es Siwalan Segar', kategori: 'Minuman', alamat: 'RT 06/RW 01, Karangturi',
    deskripsi: 'Siwalan pesisir, dipetik pagi.', jam: null, bayar: ['Tunai'], foto: ['es-siwalan'],
    produk: [['Es siwalan', 8000, 'es-siwalan'], ['Legen', 10000, null, 'botol']] },
  { slug: 'jahit-rapi', nama: 'Jahit Rapi', kategori: 'Jasa', alamat: 'RT 05/RW 01, Karangturi',
    deskripsi: 'Permak, jahit baru, dan pasang ritsleting.', jam: kecuali(5, setiap('08:00', '16:00')), bayar: ['Tunai', 'Transfer'], foto: ['jahit'],
    produk: [['Potong celana', 15000], ['Ganti ritsleting', 20000], ['Jahit kemeja', 120000]] },
  { slug: 'peyek-kacang-kenanga', nama: 'Peyek Kacang Kenanga', kategori: 'Camilan', alamat: 'RT 02/RW 03, Karangturi',
    deskripsi: 'Rempeyek renyah tanpa pengawet.', jam: setiap('07:00', '19:00'), bayar: ['Tunai', 'QRIS', 'Transfer'], foto: ['rempeyek'],
    produk: [['Peyek kacang', 12000, 'rempeyek', 'bungkus'], ['Peyek teri', 15000, null, 'bungkus'], ['Peyek kedelai', 12000, null, 'bungkus']] },
  { slug: 'toko-sembako-dan-kebutuhan-harian-berkah-karangturi', nama: 'Toko Sembako dan Kebutuhan Harian Berkah Karangturi', kategori: 'Toko',
    alamat: 'RT 07/RW 03, sebelah balai RW, Kelurahan Karangturi', deskripsi: 'Beras, telur, minyak, gas, dan sayur setiap pagi.',
    jam: setiap('00:00', '00:00'), bayar: ['Tunai', 'QRIS'], foto: ['sembako'],
    produk: [['Beras medium', 14000, null, 'kg'], ['Telur ayam', 28000, null, 'kg'], ['Paket sembako lengkap untuk hajatan dan arisan warga', 150000, 'sembako', 'paket']] },
];

const q = (nilai) => (nilai === null || nilai === undefined ? 'NULL' : typeof nilai === 'number' ? String(nilai) : `'${String(nilai).replaceAll("'", "''")}'`);
const masuk = (tabel, isi) => `INSERT INTO ${tabel} (${Object.keys(isi).join(', ')}) VALUES (${Object.values(isi).map(q).join(', ')});`;
const id = (jenis, n) => `00000000-0000-4000-${jenis}-${String(n).padStart(12, '0')}`;
const waktu = new Date().toISOString();

const sql = [
  'DROP TRIGGER IF EXISTS riwayat_tidak_diubah;',
  ...['usaha_akun', 'tersimpan', 'riwayat', 'pengajuan_foto', 'pengajuan', 'usaha_foto', 'produk', 'usaha', 'foto', 'sandi', 'sesi', 'pengguna', 'admin', 'batas_kiriman'].map((t) => `DELETE FROM ${t};`),
  `CREATE TRIGGER riwayat_tidak_diubah BEFORE UPDATE ON riwayat BEGIN SELECT RAISE(ABORT, 'riwayat tidak boleh diubah'); END;`,
  masuk('admin', { id: id('9000', 1), identitas: 'admin1@contoh.id', nama: 'Admin Satu', dibuat_pada: waktu }),
  masuk('admin', { id: id('9000', 2), identitas: 'admin2@contoh.id', nama: 'Admin Dua', dibuat_pada: waktu }),
];

const nyata = process.argv.includes('--nyata');
const nomorFoto = new Map();
for (const untuk of nyata ? [] : ['usaha', 'produk']) {
  for (const nama of ['nasi-krawu', 'es-kopi-susu', 'pudak', 'otak-otak-bandeng', 'es-siwalan', 'jahit', 'rempeyek', 'sembako', 'ikan-asap']) {
    const nomor = id('8000', nomorFoto.size + 1);
    nomorFoto.set(`${untuk}/${nama}`, nomor);
    sql.push(masuk('foto', { id: nomor, jenis: 'image/webp', untuk, besar: foto(nama), kecil: foto(nama), dibuat_pada: waktu }));
  }
}

if (!nyata) USAHA.forEach((u, i) => {
  const usaha_id = id('a000', i + 1);
  sql.push(masuk('usaha', { id: usaha_id, slug: u.slug, nama: u.nama, kategori: u.kategori, alamat: u.alamat,
    whatsapp: `6280000000${String(i + 1).padStart(2, '0')}`, deskripsi: u.deskripsi, jam_buka: u.jam && JSON.stringify(u.jam),
    metode_bayar: JSON.stringify(u.bayar), instagram: u.ig, nama_pemilik: `Pemilik Contoh ${i + 1}`,
    titik_maps: i % 2 ? null : 'https://www.google.com/maps/search/?api=1&query=Kelurahan+Karangturi+Gresik',
    persetujuan_pada: waktu, status: 'tayang', dibuat_pada: waktu, diubah_pada: waktu }));
  u.foto.forEach((nama, urutan) => sql.push(masuk('usaha_foto', { usaha_id, foto_id: nomorFoto.get(`usaha/${nama}`), urutan })));
  u.produk.forEach(([nama, harga, f, satuan], urutan) =>
    sql.push(masuk('produk', { usaha_id, urutan, nama, harga, satuan, foto_id: f ? nomorFoto.get(`produk/${f}`) : null })));
});

// Data sungguhan belum punya foto, jadi halaman memakai gambar vektor.
if (nyata) {
  const slug = (nama) => nama.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  JSON.parse(readFileSync(new URL('./usaha-nyata.json', import.meta.url), 'utf8')).forEach((u, i) => {
    const usaha_id = id('a000', i + 1);
    sql.push(
      masuk('usaha', { id: usaha_id, slug: slug(u.nama), nama: u.nama, kategori: u.kategori, alamat: u.alamat,
        whatsapp: `62800000${String(i + 1).padStart(4, '0')}`, deskripsi: u.deskripsi, jam_buka: JSON.stringify(u.jam),
        metode_bayar: JSON.stringify(['Tunai']), instagram: u.instagram, nama_pemilik: 'Belum diketahui', titik_maps: u.maps,
        persetujuan_pada: waktu, status: 'tayang', catatan_admin: `${u.catatan} Sumber: ${u.sumber}`, dibuat_pada: waktu, diubah_pada: waktu }),
      ...u.produk.map(([nama, harga, satuan], urutan) => masuk('produk', { usaha_id, urutan, nama, harga, satuan })),
      masuk('riwayat', { pelaku: 'Admin Satu (admin1@contoh.id)', tindakan: 'tambah', usaha_id, judul: u.nama, waktu }),
    );
  });
  const kt = { identitas: 'karangtaruna', nama: 'Karang Taruna' };
  sql.push(sqlAdmin(kt), ...sqlAkunSandi({ ...kt, sandi: 'contoh-pudak-senja' }));
}

if (process.argv.includes('--ramai')) {
  const lalu = (menit) => new Date(Date.now() - menit * 60_000).toISOString();
  const jam = 60;
  const hari = 24 * jam;
  const SATU = 'Admin Satu (admin1@contoh.id)';
  const DUA = 'Admin Dua (admin2@contoh.id)';
  const isi = (u, ubah = {}) => ({
    nama: u.nama, kategori: u.kategori, alamat: u.alamat, whatsapp: '628000000090', deskripsi: u.deskripsi, jamBuka: u.jam,
    metodeBayar: u.bayar, titikMaps: null, instagram: u.ig ?? null, tiktok: null, namaPemilik: 'Pemilik Contoh',
    foto: u.foto.map((f) => nomorFoto.get(`usaha/${f}`)),
    produk: u.produk.map(([nama, harga, f, satuan]) => ({ nama, harga, satuan: satuan ?? null, fotoId: f ? nomorFoto.get(`produk/${f}`) : null })),
    ...ubah,
  });
  const riwayat = (pelaku, tindakan, n, menit, teks) =>
    masuk('riwayat', { pelaku, tindakan, usaha_id: id('a000', n + 1), judul: USAHA[n].nama, sesudah: teks && JSON.stringify({ teks }), waktu: lalu(menit) });
  const ajukan = (n, baru, dasar, lain) => {
    const nomor = id('b000', n);
    sql.push(masuk('pengajuan', { id: nomor, jenis: dasar ? 'perubahan' : 'pendaftaran', isi: JSON.stringify(baru),
      dasar: dasar && JSON.stringify(dasar), status: 'menunggu', ...lain }));
    for (const f of new Set([...baru.foto, ...baru.produk.flatMap((p) => p.fotoId ?? [])])) {
      sql.push(masuk('pengajuan_foto', { pengajuan_id: nomor, foto_id: f }));
    }
  };

  // Mulai tayang dalam tujuh hari terakhir: 2, 0, 1, 3, 1, 1.
  [6, 6, 4, 3, 3, 3, 2, 1].forEach((h, n) => sql.push(riwayat(n % 2 ? DUA : SATU, n % 3 ? 'tambah' : 'setujui_pendaftaran', n, h * hari)));
  sql.push(
    riwayat(DUA, 'ubah', 6, 26 * jam, 'Alamat'),
    riwayat(DUA, 'minta_perbaikan', 2, 3 * jam, 'Foto kurang terang. Mohon kirim foto yang lebih jelas.'),
    riwayat(SATU, 'sembunyikan', 5, 50),
    `UPDATE usaha SET status = 'disembunyikan' WHERE id = ${q(id('a000', 6))};`,
  );

  const warga = { identitas: '628000000090', nama: 'Pemilik Contoh' };
  const bandeng = { nama: 'Bandeng Asap Pesisir', kategori: 'Makanan', alamat: 'RT 05/RW 02, Karangturi', deskripsi: 'Bandeng asap dengan kayu kelapa.',
    jam: setiap('08:00', '16:00'), bayar: ['Tunai'], foto: ['ikan-asap'], produk: [['Bandeng asap', 45000, 'ikan-asap', 'ekor']] };
  const kue = { nama: 'Jajanan Pasar Melati', kategori: 'Camilan', alamat: 'RT 03/RW 01, Karangturi', deskripsi: null,
    jam: null, bayar: ['Tunai', 'QRIS'], foto: ['pudak'], produk: [['Pudak kecil', 3000, 'pudak'], ['Jubung', 4000]] };
  ajukan(1, isi(bandeng), null, { identitas: warga.identitas, dikirim_pada: lalu(26 * jam) });
  ajukan(2, isi(USAHA[1], { jamBuka: setiap('14:00', '00:30'), deskripsi: 'Kopi susu gula aren, kopi tubruk, dan minuman dingin.', metodeBayar: ['Tunai', 'QRIS', 'Transfer'] }),
    isi(USAHA[1]), { usaha_id: id('a000', 2), identitas: 'warga@contoh.id', dikirim_pada: lalu(3 * jam) });
  ajukan(3, isi(kue), null, { identitas: 'warga@contoh.id', dikirim_pada: lalu(jam) });
  ajukan(4, isi(USAHA[4], { jamBuka: setiap('10:00', '17:00') }), isi(USAHA[4]), { usaha_id: id('a000', 5), identitas: warga.identitas, dikirim_pada: lalu(20) });
  ajukan(5, isi(USAHA[2]), isi(USAHA[2], { deskripsi: 'Pudak buatan rumah.' }), { usaha_id: id('a000', 3), identitas: warga.identitas,
    status: 'perlu_perbaikan', catatan: 'Foto kurang terang. Mohon kirim foto yang lebih jelas.', dikirim_pada: lalu(5 * jam), diputuskan_pada: lalu(3 * jam) });

  const kt = { identitas: 'karangtaruna', nama: 'Karang Taruna' };
  sql.push(
    sqlAdmin(kt),
    ...sqlAkunSandi({ ...kt, sandi: 'contoh-pudak-senja' }),
    ...sqlAkunSandi({ ...warga, sandi: 'contoh-pudak-senja' }),
    ...[3, 5].map((n) => masuk('usaha_akun', { usaha_id: id('a000', n), identitas: warga.identitas, dibuat_pada: lalu(hari) })),
    masuk('usaha_akun', { usaha_id: id('a000', 2), identitas: 'warga@contoh.id', dibuat_pada: lalu(hari) }),
  );
}

const folder = `${akar}.cloudflare/seed`;
rmSync(folder, { recursive: true, force: true });
mkdirSync(folder, { recursive: true });
writeFileSync(`${folder}/${Date.now()}.sql`, sql.join('\n'));
// Dijalankan sebagai migrasi pada tabel catatan terpisah, supaya bisa diulang kapan saja.
execFileSync('npx', ['cf', 'd1', 'migrations', 'apply', DB_LOKAL, '--local', '--dir', '.cloudflare/seed', '--table', 'd1_seed'],
  { cwd: akar, stdio: 'inherit', shell: process.platform === 'win32' });
