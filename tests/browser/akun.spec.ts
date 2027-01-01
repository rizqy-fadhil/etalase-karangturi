import { expect, test } from '@playwright/test';
import { masuk } from '../bantuan/masuk';

test('tersimpan ikut ke akun, dan usaha saya bisa diubah (T-27)', async ({ page, browser }) => {
  await page.goto('/usaha/krawu-pojok');
  await page.locator('[data-simpan]').click();
  const selaras = page.waitForResponse('**/api/tersimpan');
  await masuk(page, 'warga@contoh.id', '/akun');
  await selaras;

  const hpLain = await (await browser.newContext()).newPage();
  await masuk(hpLain, 'warga@contoh.id', '/tersimpan');
  await expect(hpLain.getByRole('link', { name: 'Krawu Pojok' })).toBeVisible();
  const hapus = hpLain.waitForResponse('**/api/tersimpan');
  await hpLain.locator('[data-simpan]').click();
  await hapus;
  await page.goto('/tersimpan');
  await expect(page.getByText('Krawu Pojok')).toHaveCount(0);

  const pengurus = await (await browser.newContext()).newPage();
  await masuk(pengurus, 'admin1@contoh.id', '/admin/umkm');
  await pengurus.getByRole('link', { name: 'Jahit Rapi' }).click();
  const alamat = new URL(pengurus.url()).pathname.split('/').at(-1)!;
  expect((await page.goto(`/akun/usaha/${alamat}`))!.status()).toBe(404);
  await pengurus.getByRole('button', { name: 'Hubungkan akun Google' }).click();
  await pengurus.getByLabel('Email akun Google pemilik').fill('Warga@contoh.id');
  await pengurus.getByRole('button', { name: 'Hubungkan', exact: true }).click();
  await expect(pengurus.getByLabel('Isi pesan')).toHaveValue(/terhubung ke akun Google warga@contoh\.id/);
  await pengurus.getByRole('button', { name: 'Selesai' }).click();
  await expect(pengurus.getByText('warga@contoh.id').first()).toBeVisible();

  await page.goto('/akun');
  await page.getByRole('link', { name: 'Ubah data Jahit Rapi' }).click();
  await page.locator('form[data-siap]').waitFor();
  await page.getByLabel('Harga').first().fill('17000');
  await page.getByRole('button', { name: 'Kirim perubahan' }).click();
  await expect(page.getByRole('heading', { name: 'Perubahan terkirim' })).toBeVisible();

  await page.goto('/akun');
  await expect(page.getByText('Perubahan data sedang diperiksa')).toBeVisible();
  await page.getByText('Hapus akun', { exact: true }).click();
  await page.getByRole('button', { name: 'Hapus akun saya' }).click();
  await expect(page.getByText('sudah dihapus')).toBeVisible();
  await pengurus.reload();
  await expect(pengurus.getByText('warga@contoh.id')).toHaveCount(0);
});

test('pengurus membagikan akun admin dengan kata sandi sementara (T-29)', async ({ page, browser }) => {
  await masuk(page, 'admin1@contoh.id', '/admin/kelola');
  await page.getByRole('link', { name: 'Buat akun admin' }).click();
  await page.getByLabel('Nama pengurus').fill('Karang Taruna');
  await page.getByLabel('Nama pengguna').fill('Karang Taruna');
  await page.getByRole('button', { name: 'Buat akun' }).click();
  await expect(page.getByText(/^Pakai 3 sampai 30 huruf kecil/)).toBeVisible();
  await page.getByLabel('Nama pengguna').fill('karangtaruna');
  const dikirim = page.waitForRequest('**/api/admin/admin');
  await page.getByRole('button', { name: 'Buat akun' }).click();
  await expect(page.getByRole('heading', { name: 'Akun Karang Taruna siap dipakai' })).toBeVisible();
  const sementara = await page.locator('#akun-siap [data-sandi]').innerText();
  // Kata sandi aslinya tidak pernah sampai ke server.
  expect((await dikirim).postData()).not.toContain(sementara);
  await page.getByRole('button', { name: 'Selesai' }).click();
  await expect(page).toHaveURL('/admin/kelola');

  const baru = await (await browser.newContext()).newPage();
  await baru.goto('/masuk');
  const isi = async (sandi: string) => {
    await baru.getByLabel('Nama pengguna atau nomor WhatsApp').fill('KarangTaruna');
    await baru.getByLabel('Kata sandi', { exact: true }).fill(sandi);
    await baru.getByRole('button', { name: 'Masuk', exact: true }).click();
  };
  await isi('bukan kata sandinya');
  await expect(baru.getByText('kata sandi belum cocok')).toBeVisible();
  await isi(sementara);
  await expect(baru.getByRole('heading', { name: 'Buat kata sandi Anda' })).toBeVisible();

  // Sebelum diganti, panel dan API pengurus tetap tertutup.
  await baru.goto('/admin/umkm');
  await expect(baru).toHaveURL(/\/akun\/kata-sandi/);
  const status = await baru.evaluate(async () => (await fetch('/api/admin/ekspor/usaha.csv')).status);
  expect(status).toBe(403);

  await baru.getByLabel('Kata sandi baru', { exact: true }).fill('1234567890');
  await baru.getByLabel('Ulangi kata sandi baru').fill('1234567890');
  await baru.getByRole('button', { name: 'Simpan kata sandi' }).click();
  await expect(baru.getByText('Terlalu mudah ditebak')).toBeVisible();
  await baru.getByLabel('Kata sandi baru', { exact: true }).fill('serabi hangat pagi');
  await baru.getByLabel('Ulangi kata sandi baru').fill('serabi hangat pagi');
  await baru.getByRole('button', { name: 'Simpan kata sandi' }).click();
  await expect(baru).toHaveURL('/admin/umkm');

  // Setelah dikeluarkan, akunnya langsung tertutup.
  await page.getByRole('button', { name: 'Atur Karang Taruna' }).click();
  await page.getByRole('button', { name: 'Keluarkan' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Keluarkan' }).click();
  await expect(page.getByText('karangtaruna', { exact: true })).toHaveCount(0);
  await baru.goto('/admin/umkm');
  await expect(baru).toHaveURL(/\/masuk/);
});

test('warga membuat akun dengan nomor WhatsApp, lalu lupa kata sandi (T-30)', async ({ page, browser }) => {
  await page.goto('/daftar');
  await page.getByRole('link', { name: 'Buat akun' }).click();
  await page.getByLabel('Nama Anda').fill('Warga Baru');
  await page.getByLabel('Nomor WhatsApp').fill('0800 0000 555');
  await page.getByLabel('Kata sandi', { exact: true }).fill('pendek');
  await page.getByRole('button', { name: 'Buat akun' }).click();
  await expect(page.locator('.galat', { hasText: 'Pakai minimal 10' })).toBeVisible();
  await page.getByLabel('Kata sandi', { exact: true }).fill('bandeng asap enak');
  await page.getByRole('button', { name: 'Tampilkan kata sandi' }).click();
  await expect(page.getByLabel('Kata sandi', { exact: true })).toHaveAttribute('type', 'text');
  await page.getByRole('button', { name: 'Buat akun' }).click();
  await expect(page).toHaveURL('/daftar');
  await expect(page.getByText('tercatat milik akun 0800-0000-555')).toBeVisible();

  const lain = await (await browser.newContext()).newPage();
  await lain.goto('/buat-akun');
  await lain.getByLabel('Nama Anda').fill('Orang Lain');
  await lain.getByLabel('Nomor WhatsApp').fill('+62 800 0000 555');
  await lain.getByLabel('Kata sandi', { exact: true }).fill('mencoba mengambil');
  await lain.getByRole('button', { name: 'Buat akun' }).click();
  await expect(lain.getByText('Nomor ini sudah punya akun')).toBeVisible();

  // Pengurus menghubungkan usahanya, dan kata sandi sementara ada di pesan untuk nomor itu.
  const pengurus = await (await browser.newContext()).newPage();
  await masuk(pengurus, 'admin1@contoh.id', '/admin/umkm');
  await pengurus.getByRole('link', { name: 'Otak-Otak Dermaga' }).click();
  await pengurus.getByRole('button', { name: 'Hubungkan nomor WhatsApp' }).click();
  await pengurus.getByLabel('Nomor WhatsApp pemilik').fill('08000000555');
  await pengurus.getByRole('button', { name: 'Hubungkan', exact: true }).click();
  await expect(pengurus.getByLabel('Isi pesan')).toHaveValue(/Kata sandi sementara: [a-z]+-[a-z]+-[a-z]+-\d{4}\n/);
  await expect(pengurus.getByRole('link', { name: 'Kirim lewat WhatsApp' })).toHaveAttribute('href', /wa\.me\/628000000555/);

  // Akun lama ikut keluar, dan kata sandi lamanya tidak berlaku.
  await page.goto('/akun');
  await expect(page.getByText('Anda melihat sebagai tamu')).toBeVisible();
});
