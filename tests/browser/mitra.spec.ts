import { expect, test, type Page } from '@playwright/test';
import { berkasFoto, masuk } from '../bantuan/masuk';

const pesanTerakhir = async (page: Page) => {
  await expect(page.getByLabel('Isi pesan')).toBeVisible();
  const isi = await page.getByLabel('Isi pesan').inputValue();
  await page.getByRole('button', { name: 'Selesai' }).click();
  return isi;
};
const tautanDari = (pesan: string) => new URL(pesan.match(/http\S+\/ubah\/\S+/)![0]).pathname;

test('dari pendaftaran, perbaikan, tayang, sampai ubah harga (T-08 sampai T-11)', async ({ page, browser }) => {
  test.setTimeout(90_000);
  const pengurus = await browser.newPage();
  await masuk(pengurus, 'admin1@contoh.id', '/admin/pengajuan');

  await page.goto('/daftar');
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
  await expect(page.getByRole('heading', { name: 'Pendaftaran terkirim' })).toBeVisible();
  await expect(page.getByText('Bandeng Uji sudah masuk')).toBeVisible();
  expect((await page.request.get('/usaha/bandeng-uji')).status()).toBe(404);

  // Pengurus meminta perbaikan.
  await pengurus.reload();
  await pengurus.getByRole('link', { name: 'Bandeng Uji' }).click();
  await pengurus.getByRole('button', { name: 'Minta perbaikan' }).click();
  await pengurus.getByRole('dialog').getByRole('button', { name: 'Simpan' }).click();
  await expect(pengurus.getByText('Tulis apa yang perlu diperbaiki.')).toBeVisible();
  await pengurus.getByLabel('Apa yang perlu diperbaiki?').fill('Tambahkan harga suwir.');
  await pengurus.getByRole('dialog').getByRole('button', { name: 'Simpan' }).click();
  const perbaikan = tautanDari(await pesanTerakhir(pengurus));

  await page.goto(perbaikan);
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
  await pengurus.getByRole('button', { name: 'Setujui dan tayangkan' }).click();
  await pengurus.getByRole('dialog').getByRole('button', { name: 'Setujui' }).click();
  const tautan = tautanDari(await pesanTerakhir(pengurus));
  await expect(pengurus).toHaveURL('/admin/pengajuan');
  expect((await page.goto(perbaikan))!.status()).toBe(404);
  await page.goto('/usaha/bandeng-uji');
  await expect(page.getByText('Rp45.000')).toBeVisible();

  // Ubah harga lewat tautan khusus. Harga lama tetap tampil sampai disetujui.
  const jawaban = await page.goto(tautan);
  expect(jawaban!.headers()['referrer-policy']).toBe('no-referrer');
  expect(await jawaban!.text()).toContain('noindex');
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

test('tautan yang salah ditolak tanpa membocorkan data (T-09)', async ({ page }) => {
  expect((await page.goto(`/ubah/${'a'.repeat(43)}`))!.status()).toBe(404);
  await expect(page.getByText('Tautan ini sudah tidak berlaku')).toBeVisible();
});

test('kolom jebakan dan kiriman berulang tidak masuk antrean (T-26)', async ({ page, request }) => {
  const asal = { origin: 'http://localhost:4321' };
  const robot = await request.post('/api/pengajuan', { data: { situs: 'http://spam' }, headers: asal });
  expect(robot.status()).toBe(201);

  await page.goto('/');
  const foto = await berkasFoto(page, 100, 100);
  const isiFoto = foto.buffer.toString('base64');
  const { id } = (await (
    await request.post('/api/foto', { data: { untuk: 'usaha', besar: isiFoto, kecil: isiFoto }, headers: asal })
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
    const jawaban = await request.post('/api/pengajuan', { data: { isi, setuju: true }, headers: asal });
    status.push(jawaban.status());
  }
  expect(status.slice(0, 10).every((satu) => satu === 201)).toBe(true);
  expect(status.at(-1)).toBe(429);
});
