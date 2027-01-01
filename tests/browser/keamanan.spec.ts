import { globSync } from 'node:fs';
import { expect, test, type APIRequestContext } from '@playwright/test';
import { masuk } from '../bantuan/masuk';

// Diambil dari daftar berkas, jadi halaman dan endpoint admin yang baru ikut diperiksa.
const jalur = (pola: string) =>
  globSync(pola, { cwd: 'src/pages' }).map(
    (berkas) => `/${berkas.replaceAll('\\', '/').replace(/\.(ts|astro)$/, '').replace(/(^|\/)index$/, '')}`.replace(/\[\w+\]/g, 'x'),
  );
const API = jalur('api/admin/**/*.ts');
const HALAMAN = jalur('admin/**/*.astro');

async function periksa(request: APIRequestContext, status: number, tujuan: RegExp) {
  for (const alamat of API) {
    for (const method of ['GET', 'POST', 'PUT', 'DELETE']) {
      const jawaban = await request.fetch(alamat, { method, headers: { origin: 'http://localhost:4321' } });
      expect(jawaban.status(), `${method} ${alamat}`).toBe(status);
    }
  }
  for (const alamat of HALAMAN) {
    const jawaban = await request.get(alamat, { maxRedirects: 0 });
    expect(jawaban.status(), alamat).toBe(302);
    expect(jawaban.headers().location, alamat).toMatch(tujuan);
  }
}

test('semua halaman dan endpoint admin tertutup (T-13)', async ({ page, request }) => {
  expect(API.length).toBeGreaterThan(10);
  expect(HALAMAN.length).toBeGreaterThan(10);
  await periksa(request, 401, /^\/masuk/);
  await masuk(page, 'warga@contoh.id', '/akun');
  await periksa(page.request, 403, /^\/akun\?pesan=bukan-admin$/);
});

test('isian berisi kode tidak pernah berjalan (T-18)', async ({ page }) => {
  let bahaya = false;
  page.on('dialog', (dialog) => {
    bahaya = true;
    void dialog.dismiss();
  });
  await masuk(page, 'admin1@contoh.id', '/admin/umkm');
  const kode = `<img src=x onerror=alert(1)></script><script>alert(1)</script>`.slice(0, 60);
  const produk = [{ nama: '</script><script>alert(2)</script>', harga: 1000 }];
  const data = (id: string) => ({
    setuju: true,
    catatanAdmin: '<script>alert(3)</script>',
    isi: { nama: kode, namaPemilik: kode, kategori: 'Jasa', whatsapp: '08000000321', alamat: kode, deskripsi: kode, foto: [id], produk },
  });
  const kirim = { headers: { origin: 'http://localhost:4321' } };
  const { id } = (await (
    await page.request.post('/api/admin/usaha', { ...kirim, data: data('00000000-0000-4000-8000-000000000001') })
  ).json()) as { id: string };
  for (const alamat of [`/admin/umkm/${id}`, `/admin/umkm/${id}/ubah`, '/admin/umkm', '/admin/riwayat', `/admin/cetak?usaha=${id}`, '/jelajahi?q=onerror', '/jelajahi?q=%22%3E%3Cscript%3Ealert(4)%3C/script%3E']) {
    await page.goto(alamat, { waitUntil: 'networkidle' });
  }
  await page.goto('/jelajahi?q=onerror');
  await page.locator('main a[href^="/usaha/"]').click();
  await expect(page.locator('h1')).toHaveText(kode);
  expect(bahaya).toBe(false);
});

test('alamat berbahaya dan nomor aneh ditolak', async ({ page }) => {
  await masuk(page, 'admin1@contoh.id', '/admin/umkm');
  const jawaban = await page.request.post('/api/admin/usaha', {
    headers: { origin: 'http://localhost:4321' },
    data: { setuju: true, isi: { titikMaps: 'javascript:alert(1)', whatsapp: '1', instagram: '../../x y', foto: ['../x'] } },
  });
  const { galat } = (await jawaban.json()) as { galat: { kolom: Record<string, string> } };
  expect(Object.keys(galat.kolom)).toEqual(expect.arrayContaining(['titikMaps', 'whatsapp', 'instagram', 'foto']));
});

test('halaman umum sama untuk semua orang, jadi aman disimpan di cache', async ({ page, request }) => {
  await masuk(page, 'admin1@contoh.id', '/admin/umkm');
  const usaha = (await (await request.get('/jelajahi')).text()).match(/\/usaha\/[a-z0-9-]+/)![0];
  for (const alamat of ['/', '/jelajahi?q=nasi', usaha, `${usaha}/menu`, '/tersimpan', '/tentang', '/kredit', '/privasi']) {
    const [tamu, admin] = [await request.get(alamat), await page.request.get(alamat)];
    expect(await admin.text(), alamat).toBe(await tamu.text());
    expect(admin.headers()['cache-control'], alamat).toBe('public, max-age=60');
    expect(admin.headers()['set-cookie'], alamat).toBeUndefined();
  }
  for (const alamat of ['/masuk', '/akun', '/daftar', '/admin/umkm', '/api/admin/cadangan']) {
    const jawaban = await page.request.get(alamat, { maxRedirects: 0 });
    expect(jawaban.headers()['cache-control'], alamat).toBe('private, no-store');
  }
});
