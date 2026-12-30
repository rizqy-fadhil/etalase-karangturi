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
  await pengurus.getByRole('button', { name: 'Hubungkan akun' }).click();
  await pengurus.getByLabel('Email akun Google pemilik').fill('Warga@contoh.id');
  await pengurus.getByRole('button', { name: 'Hubungkan', exact: true }).click();
  await expect(pengurus.getByLabel('Isi pesan')).toHaveValue(/terhubung ke akun Google warga@contoh\.id/);
  await pengurus.getByRole('button', { name: 'Selesai' }).click();
  await expect(pengurus.getByText('warga@contoh.id').first()).toBeVisible();

  await page.goto('/akun');
  await page.getByRole('link', { name: 'Jahit Rapi' }).click();
  await page.locator('form[data-siap]').waitFor();
  await page.getByLabel('Harga').first().fill('17000');
  await page.getByRole('button', { name: 'Kirim perubahan' }).click();
  await expect(page.getByRole('heading', { name: 'Perubahan terkirim' })).toBeVisible();

  await page.goto('/akun');
  await expect(page.getByText('Perubahan sedang diperiksa')).toBeVisible();
  await page.getByText('Hapus akun', { exact: true }).click();
  await page.getByRole('button', { name: 'Hapus akun saya' }).click();
  await expect(page.getByText('sudah dihapus')).toBeVisible();
  await pengurus.reload();
  await expect(pengurus.getByText('warga@contoh.id')).toHaveCount(0);
});
