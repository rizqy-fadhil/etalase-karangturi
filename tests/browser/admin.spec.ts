import { expect, test } from '@playwright/test';
import { berkasFoto, masuk } from '../bantuan/masuk';

test('halaman dan API admin tertutup tanpa izin (T-12, T-13)', async ({ page, request }) => {
  await page.goto('/admin/umkm');
  await expect(page).toHaveURL('/masuk?ke=%2Fadmin%2Fumkm');
  const asal = { origin: 'http://localhost:4321' };
  const kirim = () => request.post('/api/admin/admin', { data: {}, headers: asal });
  expect((await kirim()).status()).toBe(401);

  await masuk(page, 'warga@contoh.id');
  await expect(page.getByText('belum terdaftar sebagai pengurus')).toBeVisible();
  const status = await page.evaluate(async () => (await fetch('/api/admin/admin', { method: 'POST' })).status);
  expect(status).toBe(403);
  await page.getByRole('button', { name: 'Keluar' }).click();
  await expect(page.getByText('Anda sudah keluar')).toBeVisible();
});

test('menolak kiriman dari situs lain', async ({ request }) => {
  const jawaban = await request.post('/api/keluar', { headers: { origin: 'https://situs-lain.example' } });
  expect(jawaban.status()).toBe(403);
});

test('tambah, ubah, sembunyikan, dan tayangkan usaha (T-14, T-15, T-18)', async ({ page }) => {
  await masuk(page);
  await page.getByRole('link', { name: 'Tambah UMKM' }).click();
  await page.locator('form[data-siap]').waitFor();
  await page.getByRole('button', { name: 'Simpan dan tayangkan' }).click();
  await expect(page.getByText('Isi nama usaha.')).toBeVisible();
  await expect(page.getByLabel('Nama usaha')).toBeFocused();

  await page.getByLabel('Nama usaha').fill('Warung Uji Coba');
  await page.getByLabel('Nama pemilik').fill('Pemilik Rahasia');
  await page.getByText('Camilan', { exact: true }).click();
  await page.getByLabel('Nomor WhatsApp').fill('0800 0000 999');
  await page.getByLabel('Alamat').fill('RT 01/RW 01');
  await page.getByLabel('Nama produk').fill('Keripik');
  await page.getByLabel('Harga').fill('12500');
  await page.locator('[data-foto-usaha]').setInputFiles(await berkasFoto(page));
  await expect(page.getByAltText('Foto usaha')).toBeVisible();
  await page.getByLabel(/Pemilik sudah diberi tahu/).check();

  // Isian tetap ada setelah halaman dimuat ulang.
  await page.reload();
  await expect(page.getByLabel('Nama produk')).toHaveValue('Keripik');
  await expect(page.getByLabel('Harga')).toHaveValue('Rp12.500');
  await page.getByLabel(/Pemilik sudah diberi tahu/).check();
  await page.getByRole('button', { name: 'Simpan dan tayangkan' }).click();
  await expect(page.getByRole('heading', { name: 'Warung Uji Coba' })).toBeVisible();

  await page.getByRole('link', { name: 'Ubah data' }).click();
  await page.locator('form[data-siap]').waitFor();
  await page.getByLabel('Harga').fill('13000');
  await page.getByRole('button', { name: 'Simpan perubahan' }).click();
  await expect(page.getByText('Perubahan tersimpan.')).toBeVisible();

  const publik = await page.request.get('/usaha/warung-uji-coba');
  expect(await publik.text()).toContain('Rp13.000');
  expect(await publik.text()).not.toContain('Rahasia');

  const sekarang = page.url();
  for (const [tombol, status] of [['Sembunyikan', 404], ['Tayangkan', 200]] as const) {
    await page.getByRole('button', { name: tombol }).first().click();
    await page.getByRole('dialog').getByRole('button', { name: tombol }).click();
    await expect(page.locator('header p')).toHaveText(tombol === 'Sembunyikan' ? /^Disembunyikan/ : /^Tayang/);
    // Cache halaman umum sampai satu menit, jadi alamatnya dibuat berbeda.
    expect((await page.request.get(`/usaha/warung-uji-coba?${tombol}`)).status()).toBe(status);
    expect(page.url()).toBe(sekarang);
  }

  await page.goto('/admin/riwayat');
  await expect(page.locator('main ol > li > p:first-child')).toContainText([
    'Admin Satu menayangkan Warung Uji Coba',
    'Admin Satu menyembunyikan Warung Uji Coba',
    'Admin Satu mengubah data Warung Uji Coba',
    'Admin Satu menambahkan Warung Uji Coba',
  ]);
  await page.getByText('1 isian berubah').click();
  await expect(page.getByText('Harga Keripik')).toBeVisible();
});

test('kelola admin mempertahankan dua admin (T-16)', async ({ page }) => {
  await masuk(page, 'admin1@contoh.id', '/admin/kelola');
  await expect(page.getByRole('button', { name: /^Atur/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'Tambahkan akun Google' }).click();
  await page.getByLabel('Nama pengurus').fill('Admin Tiga');
  await page.getByLabel('Email akun Google').fill('admin3@contoh.id');
  await page.getByRole('button', { name: 'Tambah', exact: true }).click();
  await page.getByRole('button', { name: 'Atur Admin Tiga' }).click();
  await page.getByRole('button', { name: 'Keluarkan' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Keluarkan' }).click();
  await expect(page.getByText('Akun Google admin3@contoh.id')).toHaveCount(0);
});

test('ringkasan menampilkan keadaan terbaru dan membuka daftar yang perlu dilengkapi', async ({ page }) => {
  await masuk(page, 'admin1@contoh.id', '/admin');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Admin Satu');
  await expect(page.getByRole('heading', { name: 'Menunggu diperiksa' })).toBeVisible();
  await page.getByRole('link', { name: /^Jam buka kosong/ }).click();
  await expect(page.getByRole('link', { name: 'Es Siwalan Segar' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Krawu Pojok' })).toHaveCount(0);
  await page.getByRole('link', { name: 'Tampilkan semua' }).click();
  await expect(page.getByRole('link', { name: 'Krawu Pojok' })).toBeVisible();
});
