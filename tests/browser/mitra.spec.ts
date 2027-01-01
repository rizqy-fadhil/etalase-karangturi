import { expect, test, type APIRequestContext, type Page } from '@playwright/test';
import { berkasFoto, masuk } from '../bantuan/masuk';

const pesanTerakhir = async (page: Page) => {
  await expect(page.getByLabel('Isi pesan')).toBeVisible();
  const isi = await page.getByLabel('Isi pesan').inputValue();
  await page.getByRole('button', { name: 'Selesai' }).click();
  return isi;
};

test('dari pendaftaran, perbaikan, tayang, sampai ubah harga (T-08 sampai T-11)', async ({ page, browser }) => {
  test.setTimeout(90_000);
  const pengurus = await browser.newPage();
  await masuk(pengurus, 'admin1@contoh.id', '/admin/pengajuan');

  // Tanpa akun, halaman hanya menjelaskan dan mengajak masuk.
  await page.goto('/daftar');
  await expect(page.getByText('Ingin dibantu?')).toBeVisible();
  await expect(page.locator('form[data-form-usaha]')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Sudah punya akun' })).toHaveAttribute('href', '/masuk?ke=/daftar');
  await masuk(page, 'pemilik@contoh.id', '/daftar');
  await page.locator('form[data-siap]').waitFor();
  await page.getByRole('button', { name: 'Lanjut' }).click();
  await expect(page.getByText('Isi nama usaha.')).toBeVisible();
  await page.getByLabel('Nama usaha').fill('Bandeng Uji');
  await page.getByLabel('Nama pemilik').fill('Pemilik Uji');
  await page.getByText('Makanan', { exact: true }).click();
  await page.getByLabel('Nomor WhatsApp').fill('08000000777');
  await page.getByLabel('Alamat').fill('RT 04/RW 02');
  await page.getByText('Jam sama').click();
  await page.getByRole('button', { name: 'Lanjut' }).click();

  await expect(page.getByText('Langkah 2 dari 3')).toBeVisible();
  await page.getByLabel('Nama produk').fill('Bandeng asap');
  await page.getByLabel('Harga').fill('Rp45.000');
  await page.goBack();
  await expect(page.getByLabel('Nama usaha')).toHaveValue('Bandeng Uji');
  await page.getByRole('button', { name: 'Lanjut' }).click();
  await page.getByRole('button', { name: 'Lanjut' }).click();
  await page.reload();
  await expect(page.getByText('Langkah 3 dari 3')).toBeVisible();
  await page.locator('[data-foto-usaha]').setInputFiles(await berkasFoto(page));
  const foto = page.getByAltText('Foto usaha');
  await expect(foto).toBeVisible();
  await expect.poll(() => foto.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(100);
  await page.getByRole('button', { name: 'Kirim pendaftaran' }).click();
  await expect(page.getByText('Centang persetujuan ini dulu.')).toBeVisible();
  await page.getByLabel(/Saya pemilik usaha ini/).check();

  // Jaringan putus tidak menghilangkan isian.
  await page.route('**/api/pengajuan', (rute) => rute.abort());
  await page.getByRole('button', { name: 'Kirim pendaftaran' }).click();
  await expect(page.getByText('Belum terkirim. Periksa internet')).toBeVisible();
  await page.unroute('**/api/pengajuan');
  await page.getByRole('button', { name: 'Kirim pendaftaran' }).click();
  await expect(page.getByRole('heading', { name: 'Terkirim, terima kasih!' })).toBeVisible();
  await expect(page.getByText('memeriksa isian dan foto Bandeng Uji')).toBeVisible();
  expect((await page.request.get('/usaha/bandeng-uji')).status()).toBe(404);

  // Pengurus meminta perbaikan.
  await pengurus.reload();
  await pengurus.getByRole('link', { name: 'Bandeng Uji' }).click();
  await pengurus.getByRole('button', { name: 'Minta perbaikan' }).click();
  await pengurus.getByRole('dialog').getByRole('button', { name: 'Simpan' }).click();
  await expect(pengurus.getByText('Tulis apa yang perlu diperbaiki.')).toBeVisible();
  await pengurus.getByLabel('Apa yang perlu diperbaiki?').fill('Tambahkan harga suwir.');
  await pengurus.getByRole('dialog').getByRole('button', { name: 'Simpan' }).click();
  const pesan = await pesanTerakhir(pengurus);
  expect(pesan).toContain('Tambahkan harga suwir.');
  expect(pesan).toMatch(/\/akun\n/);

  await page.goto('/akun');
  await expect(page.getByText('Perlu diperbaiki')).toBeVisible();
  await page.getByRole('link', { name: 'Ubah data Bandeng Uji' }).click();
  await expect(page).toHaveURL(/\/akun\/pendaftaran\//);
  const perbaikan = new URL(page.url()).pathname;
  await expect(page.getByText('Tambahkan harga suwir.')).toBeVisible();
  await page.locator('form[data-siap]').waitFor();
  await page.getByRole('button', { name: 'Tambah produk' }).click();
  await page.getByLabel('Nama produk').last().fill('Bandeng suwir');
  await page.getByLabel('Harga').last().fill('25000');
  await page.getByRole('button', { name: 'Kirim perbaikan' }).click();
  await expect(page.getByRole('heading', { name: 'Perbaikan terkirim' })).toBeVisible();

  // Disetujui, lalu tayang.
  await pengurus.goto('/admin/pengajuan');
  await pengurus.getByRole('link', { name: 'Bandeng Uji' }).click();
  await expect(pengurus.getByText('Dikirim dari akun pemilik@contoh.id.')).toBeVisible();
  await pengurus.getByRole('button', { name: 'Setujui dan tayangkan' }).click();
  await pengurus.getByRole('dialog').getByRole('button', { name: 'Setujui' }).click();
  expect(await pesanTerakhir(pengurus)).toContain('/usaha/bandeng-uji');
  await expect(pengurus).toHaveURL('/admin/pengajuan');
  expect((await page.goto(perbaikan))!.status()).toBe(404);
  await page.goto('/usaha/bandeng-uji');
  await expect(page.getByText('Rp45.000')).toBeVisible();

  // Pendaftar langsung menjadi pemilik. Harga lama tetap tampil sampai perubahannya disetujui.
  await page.goto('/akun');
  await page.getByRole('link', { name: 'Ubah data Bandeng Uji' }).click();
  await expect(page).toHaveURL(/\/akun\/usaha\//);
  await page.locator('form[data-siap]').waitFor();
  await page.getByLabel('Harga').first().fill('47000');
  await page.getByRole('button', { name: 'Kirim perubahan' }).click();
  await expect(page.getByRole('heading', { name: 'Perubahan terkirim' })).toBeVisible();
  expect(await (await page.request.get('/usaha/bandeng-uji?1')).text()).toContain('Rp45.000');

  await pengurus.reload();
  await expect(pengurus.getByText('Ubah harga bandeng asap')).toBeVisible();
  await pengurus.getByRole('link', { name: 'Bandeng Uji' }).click();
  await expect(pengurus.getByRole('heading', { name: 'Harga Bandeng asap' })).toBeVisible();
  await pengurus.getByRole('button', { name: 'Setujui perubahan' }).click();
  await pengurus.getByRole('dialog').getByRole('button', { name: 'Setujui' }).click();
  expect(await pesanTerakhir(pengurus)).toContain('sudah tampil');
  expect(await (await page.request.get('/usaha/bandeng-uji?2')).text()).toContain('Rp47.000');
});

test('hanya akun pemilik yang bisa mengirim data usaha (T-09)', async ({ page, browser, request }) => {
  const asal = { origin: 'http://localhost:4321' };
  const kirim = (konteks: APIRequestContext, alamat: string) =>
    konteks.post(alamat, { data: { setuju: true, versi: 1, isi: {} }, headers: asal }).then((j) => j.status());

  const pengurus = await (await browser.newContext()).newPage();
  await masuk(pengurus, 'admin1@contoh.id', '/admin/umkm');
  await pengurus.getByRole('link', { name: 'Kopi Gang Tiga' }).click();
  await expect(pengurus.getByRole('heading', { name: 'Akun pemilik' })).toBeVisible();
  const id = new URL(pengurus.url()).pathname.split('/').at(-1)!;

  for (const alamat of ['/api/pengajuan', '/api/foto', `/api/akun/usaha/${id}`, `/api/akun/pendaftaran/${id}`]) {
    expect(await kirim(request, alamat), alamat).toBe(401);
  }
  expect((await request.get(`/akun/usaha/${id}`, { maxRedirects: 0 })).status()).toBe(302);

  await masuk(page, 'oranglain@contoh.id', '/akun');
  for (const jenis of ['usaha', 'pendaftaran']) {
    expect(await kirim(page.request, `/api/akun/${jenis}/${id}`)).toBe(404);
    expect((await page.goto(`/akun/${jenis}/${id}`))!.status()).toBe(404);
  }
  // Alamat lama yang memakai tautan khusus sudah tidak ada.
  expect((await page.request.get(`/ubah/${'a'.repeat(43)}`)).status()).toBe(404);
});

test('kiriman berulang dari satu akun dibatasi (T-26)', async ({ page }) => {
  const asal = { origin: 'http://localhost:4321' };
  await masuk(page, 'berulang@contoh.id', '/akun');
  await page.getByRole('heading', { name: 'Halo, berulang' }).waitFor();
  const foto = await berkasFoto(page, 100, 100);
  const isiFoto = foto.buffer.toString('base64');
  const { id } = (await (
    await page.request.post('/api/foto', { data: { untuk: 'usaha', besar: isiFoto, kecil: isiFoto }, headers: asal })
  ).json()) as { id: string };
  const isi = {
    nama: 'Kiriman Berulang',
    namaPemilik: 'Uji',
    kategori: 'Jasa',
    whatsapp: '08000000123',
    alamat: 'RT 01',
    foto: [id],
    produk: [{ nama: 'Jasa', harga: null }],
  };
  const status: number[] = [];
  for (let i = 0; i < 22; i++) {
    const jawaban = await page.request.post('/api/pengajuan', { data: { isi, setuju: true }, headers: asal });
    status.push(jawaban.status());
  }
  expect(status.slice(0, 20).every((satu) => satu === 201)).toBe(true);
  expect(status.at(-1)).toBe(429);
});
