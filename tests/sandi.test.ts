import { beforeEach, describe, expect, it } from 'vitest';
import { sqlAkunSandi, turunkan } from '../database/sandi.mjs';
import { buatAkun, gantiSandi, masukSandi, perintahAkunSandi } from '../src/lib/data/sandi';
import { bacaSesi } from '../src/lib/data/sesi';
import { Bentrok } from '../src/lib/data/umum';
import { rapikanIdentitas, tulisIdentitas } from '../src/lib/identitas';
import { BENTUK_KUNCI, buatSandiSementara, periksaSandi, turunkanKunci } from '../src/lib/sandi';
import { dbUji } from './bantuan/db';

const NOMOR = '628000000001';
const akun = { identitas: NOMOR, nama: 'Pemilik Contoh', kunci: 'kunci-satu' };
let db: D1Database;
beforeEach(() => {
  db = dbUji();
});

describe('identitas', () => {
  it('menyamakan cara menulis nomor dan nama pengguna', () => {
    for (const teks of ['0800 0000 001', '+62 800-0000-001', '8000000001']) expect(rapikanIdentitas(teks)).toBe(NOMOR);
    expect(rapikanIdentitas(' KarangTaruna ')).toBe('karangtaruna');
    for (const teks of ['', 'a b', 'ab', '1abc', 'a@contoh.id', '12345']) expect(rapikanIdentitas(teks)).toBeNull();
    expect(tulisIdentitas(NOMOR)).toBe('0800-0000-001');
  });
});

describe('kata sandi dari laptop', () => {
  it('bisa dipakai masuk di website', async () => {
    const [sandi, identitas] = ['pudak senja enak', 'karangtaruna'];
    expect(turunkan(sandi, identitas)).toBe(await turunkanKunci(sandi, identitas));
    await db.batch(sqlAkunSandi({ identitas, nama: "Karang 'Taruna'", sandi, sementaraHari: 7 }).map((sql) => db.prepare(sql)));
    expect(await masukSandi(db, identitas, await turunkanKunci(sandi, identitas))).toMatchObject({ sementara: true });
  });
});

describe('kata sandi di browser', () => {
  it('menghasilkan kunci yang sama untuk isian yang sama, dan berbeda untuk akun lain', async () => {
    const [a, b, c] = await Promise.all([
      turunkanKunci('pudak senja enak', NOMOR),
      turunkanKunci('pudak senja enak', NOMOR),
      turunkanKunci('pudak senja enak', 'karangtaruna'),
    ]);
    expect(a).toMatch(BENTUK_KUNCI);
    expect(b).toBe(a);
    expect(c).not.toBe(a);
  });

  it('menolak yang pendek dan mudah ditebak', () => {
    for (const sandi of ['pendek', '1234567890', 'aaaaaaaaaaaa', 'qwertyuiop', '08000000001x']) {
      expect(periksaSandi(sandi, NOMOR), sandi).not.toBeNull();
    }
    expect(periksaSandi('warung biru laut', NOMOR)).toBeNull();
  });

  it('membuat kata sandi sementara yang selalu lolos pemeriksaan', () => {
    const semua = new Set(Array.from({ length: 200 }, buatSandiSementara));
    expect(semua.size).toBeGreaterThan(195);
    for (const sandi of semua) {
      expect(sandi).toMatch(/^[a-z]+-[a-z]+-[a-z]+-\d{4}$/);
      expect(periksaSandi(sandi)).toBeNull();
    }
  });
});

describe('akun dengan kata sandi', () => {
  it('bisa dibuat sekali, lalu dipakai masuk', async () => {
    const token = await buatAkun(db, akun);
    expect(await bacaSesi(db, token)).toMatchObject({
      pengguna: { identitas: NOMOR, nama: 'Pemilik Contoh', bersandi: true },
      admin: null,
      wajibGanti: false,
    });
    await expect(buatAkun(db, { ...akun, kunci: 'kunci-lain' })).rejects.toThrow(Bentrok);
    expect(await masukSandi(db, NOMOR, 'kunci-lain')).toBe('salah');
    expect(await masukSandi(db, 'tidakada', 'kunci-satu')).toBe('salah');
    expect(await masukSandi(db, NOMOR, 'kunci-satu')).toMatchObject({ admin: false, sementara: false });
  });

  it('tidak menyimpan kunci apa adanya', async () => {
    await buatAkun(db, akun);
    const { results } = await db.prepare('SELECT * FROM sandi').all();
    expect(JSON.stringify(results)).not.toContain('kunci-satu');
  });

  it('mengganti kata sandi hanya dengan yang lama, dan mengeluarkan HP lain', async () => {
    const lama = await buatAkun(db, akun);
    const { id } = (await bacaSesi(db, lama))!.pengguna;
    expect(await gantiSandi(db, id, 'salah', 'kunci-dua')).toBeNull();
    expect(await gantiSandi(db, id, null, 'kunci-dua')).toBeNull();
    const baru = (await gantiSandi(db, id, 'kunci-satu', 'kunci-dua'))!;
    expect(await bacaSesi(db, lama)).toBeNull();
    expect(await bacaSesi(db, baru)).not.toBeNull();
    expect(await masukSandi(db, NOMOR, 'kunci-satu')).toBe('salah');
  });

  it('mewajibkan kata sandi sementara diganti sebelum kedaluwarsa', async () => {
    const lama = await buatAkun(db, akun);
    await db.batch(await perintahAkunSandi(db, { ...akun, kunci: 'sementara' }, true));
    expect(await bacaSesi(db, lama)).toBeNull();
    const masuk = await masukSandi(db, NOMOR, 'sementara');
    if (typeof masuk === 'string') throw new Error(masuk);
    const sesi = (await bacaSesi(db, masuk.token))!;
    expect(sesi.wajibGanti).toBe(true);
    // Kata sandi sementara tidak boleh dipakai lagi sebagai kata sandi baru.
    expect(await gantiSandi(db, sesi.pengguna.id, null, 'sementara')).toBeNull();
    const baru = (await gantiSandi(db, sesi.pengguna.id, null, 'kunci-tiga'))!;
    expect((await bacaSesi(db, baru))!.wajibGanti).toBe(false);

    await db.batch(await perintahAkunSandi(db, { ...akun, kunci: 'sementara' }, true));
    await db.prepare("UPDATE sandi SET sementara_sampai = '2020-01-01T00:00:00.000Z'").run();
    expect(await masukSandi(db, NOMOR, 'sementara')).toBe('kedaluwarsa');
  });
});
