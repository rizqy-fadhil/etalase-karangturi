import { expect, test, type Page } from '@playwright/test';

const tanpaGeser = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);

test('beranda membuka Jelajahi yang sudah tersaring (T-01)', async ({ page }) => {
  const galat: string[] = [];
  page.on('console', (pesan) => pesan.type() === 'error' && galat.push(pesan.text()));
  await page.goto('/');
  await tanpaGeser(page);
  await page.getByRole('link', { name: 'Oleh-oleh', exact: true }).click();
  await expect(page).toHaveURL(/kategori=Oleh-oleh/);
  await expect(page.getByRole('link', { name: 'Pudak Pawon' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Krawu Pojok' })).toHaveCount(0);
  expect(galat).toEqual([]);
});

test('pencarian menurut usaha, produk, dan tanpa hasil (T-02)', async ({ page }) => {
  await page.goto('/jelajahi');
  const cari = page.getByRole('searchbox');
  await cari.fill('KRAWU');
  await cari.press('Enter');
  await expect(page.getByRole('link', { name: 'Krawu Pojok' })).toBeVisible();
  await cari.fill('kopi susu');
  await cari.press('Enter');
  await expect(page.getByRole('link', { name: 'Kopi Gang Tiga' })).toBeVisible();
  await cari.fill('zzz');
  await cari.press('Enter');
  await expect(page.getByText('Belum ada usaha yang cocok')).toBeVisible();
  await page.getByRole('link', { name: 'Lihat semua usaha' }).click();
  await expect(page.getByText(/^\d+ usaha$/)).toBeVisible();
});

test('pencarian tidak menambah permintaan halaman ke server (T-02, T-20)', async ({ page }) => {
  const diminta: string[] = [];
  page.on('request', (r) => r.isNavigationRequest() && diminta.push(new URL(r.url()).search));
  await page.goto('/');
  const cari = page.getByRole('searchbox');
  await cari.fill('nasi');
  await cari.press('Enter');
  await expect(page).toHaveURL(/\/jelajahi#cari=nasi$/);
  await expect(page.getByRole('link', { name: 'Krawu Pojok' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Pudak Pawon' })).toBeHidden();
  await page.getByRole('link', { name: 'Oleh-oleh', exact: true }).click();
  await expect(cari).toHaveValue('nasi');
  await expect(page.getByText('Belum ada usaha yang cocok')).toBeVisible();
  await cari.fill('pudak');
  await page.getByRole('link', { name: 'Pudak Pawon' }).click();
  await page.goBack();
  await expect(cari).toHaveValue('pudak');
  await expect(page.getByRole('link', { name: 'Pudak Pawon' })).toBeVisible();
  expect(diminta.every((s) => !s.includes('q='))).toBe(true);
});

test('pencarian tetap jalan tanpa JavaScript', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto('/jelajahi');
  await page.getByRole('searchbox').fill('kopi susu');
  await page.getByRole('searchbox').press('Enter');
  await expect(page).toHaveURL(/q=kopi/);
  await expect(page.getByRole('link', { name: 'Kopi Gang Tiga' })).toBeVisible();
  await page.close();
});

test('profil memuat kontak, dan data pribadi tidak ikut (T-03, T-05, T-19)', async ({ page }) => {
  const jawaban = await page.goto('/usaha/krawu-pojok');
  const html = await jawaban!.text();
  expect(html).not.toMatch(/pemilik/i);
  await tanpaGeser(page);
  const pesan = page.getByRole('link', { name: 'Pesan lewat WhatsApp' });
  await expect(pesan).toHaveAttribute('href', /^https:\/\/wa\.me\/62\d+\?text=Halo%20Krawu%20Pojok/);
  await page.getByRole('link', { name: 'Lihat semua, 8 produk' }).click();
  await expect(page.getByText('8 produk')).toBeVisible();
  await expect(page.locator('main li img')).not.toHaveCount(8);
});

test('usaha tersimpan tetap ada setelah dimuat ulang (T-06)', async ({ page }) => {
  await page.goto('/usaha/krawu-pojok');
  const simpan = page.locator('[data-simpan]');
  await simpan.click();
  await expect(simpan).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/tersimpan');
  await expect(page.getByRole('link', { name: 'Krawu Pojok' })).toBeVisible();
  await page.locator('[data-simpan]').click();
  await page.reload();
  await expect(page.getByRole('link', { name: 'Krawu Pojok' })).toHaveCount(0);
});

test('halaman yang tidak ada memberi status 404', async ({ page }) => {
  expect((await page.goto('/usaha/tidak-ada'))!.status()).toBe(404);
  await expect(page.getByText('Halaman ini tidak ada')).toBeVisible();
});

test('pencarian yang sangat panjang tidak menggagalkan halaman', async ({ page }) => {
  // D1 menolak pola LIKE di atas 50 byte, dan tiruannya di test unit tidak.
  expect((await page.goto(`/jelajahi?q=${'a'.repeat(200)}`))!.status()).toBe(200);
  expect((await page.goto('/jelajahi?q=%25'))!.status()).toBe(200);
  await expect(page.getByText('Belum ada usaha yang cocok')).toBeVisible();
});

test('harga dan status kartu usaha sejajar walau panjang namanya berbeda', async ({ page }) => {
  await page.goto('/jelajahi');
  const kartu = await page.locator('article:has(h3)').evaluateAll((semua) =>
    semua.map((satu) => {
      const atas = satu.getBoundingClientRect().top;
      const nama = satu.querySelector('h3')!;
      return {
        harga: Math.round(satu.querySelector('.harga')!.getBoundingClientRect().top - atas),
        terpotong: nama.scrollHeight > nama.clientHeight + 2,
      };
    }),
  );
  expect(new Set(kartu.map((satu) => satu.harga)).size).toBe(1);
  expect(kartu.some((satu) => satu.terpotong)).toBe(true);
});
