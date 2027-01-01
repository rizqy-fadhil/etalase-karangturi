import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { masuk } from '../bantuan/masuk';

test('ekspor, ubah, lalu impor lagi (T-17)', async ({ page }) => {
  await masuk(page, 'admin1@contoh.id', '/admin/data');
  const csv = await (await page.request.get('/api/admin/ekspor/usaha.csv')).text();
  const pilih = (isi: string) =>
    page.getByLabel('Berkas CSV').setInputFiles({ name: 'data.csv', mimeType: 'text/csv', buffer: Buffer.from(isi) });
  await pilih(csv);
  await expect(page.getByText(/^0 baru, 0 berubah, \d+ tidak berubah, 0 ganda, 0 perlu diperbaiki/)).toBeVisible();
  await pilih(csv.replace('Rp65.000', 'Rp70.000'));
  await expect(page.getByText('Harga Otak-otak bandeng utuh: Rp65.000 / ekor menjadi Rp70.000 / ekor')).toBeVisible();
  await page.getByRole('button', { name: 'Simpan 1 usaha' }).click();
  await expect(page).toHaveURL(/\/admin\/umkm/);
  expect(await (await page.request.get('/usaha/otak-otak-dermaga')).text()).toContain('Rp70.000');
});

test('cadangan lengkap memuat foto dan riwayat', async ({ page }) => {
  await masuk(page, 'admin1@contoh.id', '/admin/data');
  const unduhan = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Unduh cadangan lengkap' }).click();
  const berkas = await (await unduhan).path();
  const { tabel } = JSON.parse(readFileSync(berkas, 'utf8')) as { tabel: Record<string, Record<string, string>[]> };
  expect(tabel.usaha.length).toBeGreaterThanOrEqual(8);
  expect(tabel.foto.every((foto) => foto.besar.length > 1000)).toBe(true);
  expect(tabel).not.toHaveProperty('sesi');
});

test('QR menuju alamat yang tepat dan lembar cetak muat (T-23)', async ({ page }) => {
  await masuk(page, 'admin1@contoh.id', '/admin/umkm');
  await page.getByRole('link', { name: 'Krawu Pojok' }).click();
  await page.getByRole('link', { name: 'Cetak QR' }).click();
  await expect(page.getByText('http://localhost:4321/usaha/krawu-pojok')).toBeVisible();
  await page.getByRole('link', { name: 'Cetak stiker A6' }).click();
  await expect(page.getByRole('heading', { name: 'Krawu Pojok' })).toBeVisible();
  const pdf = (await page.pdf({ preferCSSPageSize: true, printBackground: true })).toString('latin1');
  expect(pdf.match(/\/Type \/Page\b/g)).toHaveLength(1);
  // 105 x 148 mm dalam satuan titik.
  const [, lebar, tinggi] = pdf.match(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/)!.map(Number);
  expect([Math.round(lebar), Math.round(tinggi)]).toEqual([298, 420]);
});
