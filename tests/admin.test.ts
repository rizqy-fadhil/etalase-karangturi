import { beforeEach, describe, expect, it } from 'vitest';
import { daftarAdmin, keluarkanAdmin, sandiAdmin, tambahAdmin } from '../src/lib/data/admin';
import { profilUsaha, daftarUsaha } from '../src/lib/data/publik';
import {
  bacaPengajuan,
  daftarPengajuan,
  kirimPendaftaran,
  kirimPerubahan,
  kirimUlang,
  pengajuanTerbuka,
  putuskan,
  pendaftaranSaya,
  semuaPendaftaranSaya,
} from '../src/lib/data/pengajuan';
import { bacaRiwayat } from '../src/lib/data/riwayat';
import { buatAkun, masukSandi } from '../src/lib/data/sandi';
import { bacaSesi, mulaiSesi, type Admin } from '../src/lib/data/sesi';
import { akunUsaha, hapusAkun, milikSaya, sandiPemilik, ubahAkunUsaha, usahaSaya } from '../src/lib/data/akun';
import { Bentrok } from '../src/lib/data/umum';
import { bacaUsaha, tambahUsaha, ubahStatus, ubahUsaha } from '../src/lib/data/usaha';
import { periksaIsi } from '../src/lib/usaha/validasi';
import type { IsiUsaha } from '../src/lib/usaha/tipe';
import { dbUji, idFoto, isiFoto, WAKTU } from './bantuan/db';
import { isian } from './bantuan/isian';

const A: Admin = { id: 'a1', identitas: 'satu@contoh.id', nama: 'Satu' };
const B: Admin = { id: 'a2', identitas: 'dua@contoh.id', nama: 'Dua' };
const PEMILIK = 'pemilik@contoh.id';
let db: D1Database;
let isi: IsiUsaha;

beforeEach(async () => {
  db = dbUji();
  for (const admin of [A, B]) {
    await db
      .prepare('INSERT INTO admin (id, identitas, nama, dibuat_pada) VALUES (?, ?, ?, ?)')
      .bind(admin.id, admin.identitas, admin.nama, WAKTU)
      .run();
  }
  await isiFoto(db, idFoto(1));
  const hasil = periksaIsi(isian({ foto: [idFoto(1)] }));
  if (!hasil.sah) throw new Error(JSON.stringify(hasil.galat));
  isi = hasil.isi;
});

const tambah = (nama = isi.nama) =>
  tambahUsaha(db, A, { ...isi, nama }, { persetujuanPada: WAKTU, catatanAdmin: null });
const setuju = { keputusan: 'setujui', putaran: 1, versi: null, catatan: null } as const;

describe('usaha', () => {
  it('memberi alamat halaman yang unik dan tidak berubah saat nama diganti', async () => {
    const [satu, dua, tiga] = [await tambah(), await tambah(), await tambah()];
    const slug = await Promise.all([satu, dua, tiga].map(async (id) => (await bacaUsaha(db, id))!.slug));
    expect(slug).toEqual([slug[0], `${slug[0]}-2`, `${slug[0]}-3`]);
    await ubahUsaha(db, A, satu, 1, { ...isi, nama: 'Nama Baru' }, null);
    expect((await bacaUsaha(db, satu))!.slug).toBe(slug[0]);
  });

  it('menolak simpanan admin yang memakai data lama', async () => {
    const id = await tambah();
    await ubahUsaha(db, A, id, 1, { ...isi, alamat: 'RT 01/RW 01' }, null);
    await expect(ubahUsaha(db, B, id, 1, { ...isi, alamat: 'RT 09/RW 09' }, null)).rejects.toThrow(Bentrok);
    expect((await bacaUsaha(db, id))!.isi.alamat).toBe('RT 01/RW 01');
  });

  it('menyembunyikan tanpa menghapus, lalu menayangkan lagi (T-14)', async () => {
    const id = await tambah();
    const { slug } = (await bacaUsaha(db, id))!;
    await ubahStatus(db, A, id, 'disembunyikan');
    expect(await profilUsaha(db, slug)).toBeNull();
    expect(await daftarUsaha(db)).toEqual([]);
    await ubahStatus(db, A, id, 'tayang');
    expect((await profilUsaha(db, slug))?.nama).toBe(isi.nama);
  });

  it('mencatat pelaku dan isi sebelum serta sesudah (T-15)', async () => {
    const id = await tambah();
    await ubahUsaha(db, B, id, 1, { ...isi, alamat: 'RT 01/RW 01' }, null);
    const { baris } = await bacaRiwayat(db);
    expect(baris.map((b) => [b.tindakan, b.pelaku])).toEqual([
      ['ubah', 'Dua (dua@contoh.id)'],
      ['tambah', 'Satu (satu@contoh.id)'],
    ]);
    expect(baris[0].sebelum).toMatchObject({ alamat: isi.alamat });
    expect(baris[0].sesudah).toMatchObject({ alamat: 'RT 01/RW 01' });
  });
});

describe('pengajuan', () => {
  it('menayangkan pendaftaran hanya setelah disetujui, dan hanya sekali (T-11)', async () => {
    const id = await kirimPendaftaran(db, PEMILIK, isi);
    expect(await daftarUsaha(db)).toEqual([]);
    const hasil = (await putuskan(db, A, id, setuju))!;
    expect((await profilUsaha(db, hasil.slug!))?.nama).toBe(isi.nama);
    const [usaha] = await usahaSaya(db, PEMILIK);
    expect(usaha).toMatchObject({ nama: isi.nama, status: 'tayang', perubahan: null });
    expect(await milikSaya(db, 'lain@contoh.id', usaha.id)).toBe(false);
    await expect(putuskan(db, B, id, setuju)).rejects.toThrow(Bentrok);
    expect(await daftarUsaha(db)).toHaveLength(1);
  });

  it('menahan keputusan atas kiriman yang sudah diperbarui pemilik', async () => {
    const id = await kirimPendaftaran(db, PEMILIK, isi);
    await kirimUlang(db, id, PEMILIK, { ...isi, alamat: 'RT 01/RW 01' });
    await expect(putuskan(db, A, id, setuju)).rejects.toThrow(Bentrok);
  });

  it('hanya membuka pendaftaran untuk akun pengirimnya, sampai diputuskan (T-09)', async () => {
    const id = await kirimPendaftaran(db, PEMILIK, isi);
    await putuskan(db, A, id, { ...setuju, keputusan: 'minta_perbaikan', catatan: 'Foto buram' });
    expect(await pendaftaranSaya(db, 'lain@contoh.id', id)).toBeNull();
    expect((await pendaftaranSaya(db, PEMILIK, id))!.catatan).toBe('Foto buram');
    await kirimUlang(db, id, PEMILIK, isi);
    expect((await bacaPengajuan(db, id))!.status).toBe('menunggu');
    await putuskan(db, A, id, { ...setuju, putaran: 2 });
    expect(await pendaftaranSaya(db, PEMILIK, id)).toBeNull();
    expect(await semuaPendaftaranSaya(db, PEMILIK)).toEqual([]);
  });

  it('tidak menghubungkan akun yang sudah dihapus pemiliknya', async () => {
    await mulaiSesi(db, { googleId: 'g9', email: PEMILIK, nama: 'Pemilik' });
    const { id: penggunaId } = (await db.prepare('SELECT id FROM pengguna').first<{ id: string }>())!;
    const id = await kirimPendaftaran(db, PEMILIK, isi);
    await hapusAkun(db, { id: penggunaId, identitas: PEMILIK, nama: 'Pemilik' });
    expect((await bacaPengajuan(db, id))!.identitas).toBeNull();
    await putuskan(db, A, id, setuju);
    expect(await daftarUsaha(db)).toHaveLength(1);
    expect(await usahaSaya(db, PEMILIK)).toEqual([]);
  });

  it('menolak tanpa menayangkan dan menyimpan alasannya', async () => {
    const id = await kirimPendaftaran(db, PEMILIK, isi);
    await putuskan(db, A, id, { ...setuju, keputusan: 'tolak', catatan: 'Data ganda' });
    expect(await daftarUsaha(db)).toEqual([]);
    expect((await daftarPengajuan(db, ['ditolak']))[0].catatan).toBe('Data ganda');
  });

  it('membiarkan data lama tayang sampai perubahan disetujui (T-10)', async () => {
    const id = await tambah();
    const { slug } = (await bacaUsaha(db, id))!;
    const produk = [{ ...isi.produk[0], harga: 99_000 }];
    await kirimPerubahan(db, id, PEMILIK, 1, { ...isi, produk });
    expect((await profilUsaha(db, slug))!.produk[0].harga).toBe(isi.produk[0].harga);
    const terbuka = (await pengajuanTerbuka(db, id))!;
    await putuskan(db, A, terbuka.id, { ...setuju, versi: 1 });
    expect((await profilUsaha(db, slug))!.produk[0].harga).toBe(99_000);
  });

  it('hanya menyimpan satu perubahan terbuka per usaha', async () => {
    const id = await tambah();
    await kirimPerubahan(db, id, PEMILIK, 1, { ...isi, alamat: 'Satu' });
    await kirimPerubahan(db, id, PEMILIK, 1, { ...isi, alamat: 'Dua' });
    const menunggu = await daftarPengajuan(db, ['menunggu']);
    expect(menunggu.map((p) => [p.isi.alamat, p.putaran])).toEqual([['Dua', 2]]);
  });

  it('tidak menghapus perubahan admin yang terjadi di tengah pemeriksaan', async () => {
    const id = await tambah();
    await kirimPerubahan(db, id, PEMILIK, 1, { ...isi, alamat: 'Dari pemilik' });
    await ubahUsaha(db, B, id, 1, { ...isi, deskripsi: 'Dari admin' }, null);
    const { id: pengajuan } = (await pengajuanTerbuka(db, id))!;
    await expect(putuskan(db, A, pengajuan, { ...setuju, versi: 1 })).rejects.toThrow(Bentrok);
    await putuskan(db, A, pengajuan, { ...setuju, versi: 2 });
    expect((await bacaUsaha(db, id))!.isi).toMatchObject({ alamat: 'Dari pemilik', deskripsi: 'Dari admin' });
  });
});

describe('akun pemilik', () => {
  it('dihubungkan admin, lalu bisa dilepas', async () => {
    const id = await tambahUsaha(db, A, isi, { persetujuanPada: WAKTU, catatanAdmin: null });
    await ubahAkunUsaha(db, A, id, PEMILIK, true);
    expect(await milikSaya(db, PEMILIK, id)).toBe(true);
    await expect(ubahAkunUsaha(db, A, id, PEMILIK, true)).rejects.toThrow(Bentrok);
    await ubahAkunUsaha(db, A, id, 'anak@contoh.id', true);
    expect(await akunUsaha(db, id)).toHaveLength(2);
    await ubahAkunUsaha(db, A, id, PEMILIK, false);
    expect(await milikSaya(db, PEMILIK, id)).toBe(false);
  });
});

describe('admin', () => {
  it('mempertahankan minimal dua admin dan langsung mencabut akses (T-12, T-16)', async () => {
    expect(await keluarkanAdmin(db, A, B.id)).toMatch(/dua admin/);
    await tambahAdmin(db, A, { nama: 'Tiga', identitas: 'Tiga@Contoh.id' });
    const token = await mulaiSesi(db, { googleId: 'g3', email: 'tiga@contoh.id', nama: 'Tiga' });
    expect((await bacaSesi(db, token))?.admin?.nama).toBe('Tiga');
    const tiga = (await daftarAdmin(db)).find((admin) => admin.nama === 'Tiga')!;
    expect(await keluarkanAdmin(db, A, tiga.id)).toBeNull();
    expect(await bacaSesi(db, token)).toBeNull();
    const lagi = await mulaiSesi(db, { googleId: 'g3', email: 'tiga@contoh.id', nama: 'Tiga' });
    expect((await bacaSesi(db, lagi))?.admin).toBeNull();
    expect(await keluarkanAdmin(db, A, A.id)).toMatch(/diri sendiri/);
  });

  it('menolak email yang sudah menjadi admin', async () => {
    await expect(tambahAdmin(db, A, { nama: 'Dua lagi', identitas: 'DUA@contoh.id' })).rejects.toThrow(Bentrok);
  });
});

describe('akun admin dengan kata sandi', () => {
  it('langsung bisa dipakai masuk, dan hilang setelah dikeluarkan (T-28)', async () => {
    await tambahAdmin(db, A, { nama: 'Karang Taruna', identitas: 'karangtaruna', kunci: 'sementara' });
    const masuk = await masukSandi(db, 'karangtaruna', 'sementara');
    expect(masuk).toMatchObject({ admin: true, sementara: true });
    const { token } = masuk as { token: string };
    const sesi = (await bacaSesi(db, token))!;
    expect(sesi).toMatchObject({ wajibGanti: true, admin: { nama: 'Karang Taruna' } });
    expect(await hapusAkun(db, sesi.pengguna)).toBe(false);

    const kt = (await daftarAdmin(db)).find((admin) => admin.identitas === 'karangtaruna')!;
    expect(await sandiAdmin(db, A, kt.id, 'sementara-dua')).toMatchObject({ identitas: 'karangtaruna' });
    expect(await bacaSesi(db, token)).toBeNull();
    expect(await masukSandi(db, 'karangtaruna', 'sementara')).toBe('salah');
    expect(await sandiAdmin(db, A, B.id, 'x')).toBeNull();

    expect(await keluarkanAdmin(db, A, kt.id)).toBeNull();
    expect(await masukSandi(db, 'karangtaruna', 'sementara-dua')).toBe('salah');
    await tambahAdmin(db, A, { nama: 'Pengurus baru', identitas: 'karangtaruna', kunci: 'sementara-tiga' });
    expect(await masukSandi(db, 'karangtaruna', 'sementara-tiga')).toMatchObject({ admin: true });
  });

  it('tidak menyimpan kata sandi di riwayat', async () => {
    await tambahAdmin(db, A, { nama: 'Karang Taruna', identitas: 'karangtaruna', kunci: 'rahasia-sekali' });
    expect(JSON.stringify(await bacaRiwayat(db))).not.toContain('rahasia');
  });
});

describe('akun pemilik dengan nomor WhatsApp', () => {
  const NOMOR = '628000000001';

  it('dibuatkan pengurus, dan mengambil alih akun yang lebih dulu dibuat orang lain', async () => {
    const id = await tambah();
    const penyusup = await buatAkun(db, { identitas: NOMOR, nama: 'Orang lain', kunci: 'kunci-penyusup' });
    await sandiPemilik(db, A, id, { identitas: NOMOR, kunci: 'sementara' });
    expect(await bacaSesi(db, penyusup)).toBeNull();
    expect(await masukSandi(db, NOMOR, 'kunci-penyusup')).toBe('salah');
    expect(await masukSandi(db, NOMOR, 'sementara')).toMatchObject({ sementara: true });
    expect(await milikSaya(db, NOMOR, id)).toBe(true);

    await sandiPemilik(db, A, id, { identitas: NOMOR, kunci: 'sementara-dua' });
    expect(await akunUsaha(db, id)).toEqual([NOMOR]);
    const { baris } = await bacaRiwayat(db);
    expect(baris.slice(0, 2).map((b) => b.tindakan)).toEqual(['sandi_baru', 'hubungkan_akun']);
  });
});
