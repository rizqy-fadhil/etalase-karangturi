import type { Page } from '@playwright/test';

export async function masuk(page: Page, email = 'admin1@contoh.id', ke = '/admin/umkm') {
  await page.goto(`/masuk?ke=${encodeURIComponent(ke)}`);
  const pilihan = page.getByLabel(/Masuk untuk pengembangan/);
  // Akun lain ditambahkan ke daftar supaya tiap test memakai pemilik yang berbeda.
  await pilihan.evaluate((el, isi) => void el.appendChild(new Option(isi)), email);
  await pilihan.selectOption(email);
  await page.getByRole('button', { name: 'Masuk dengan akun contoh' }).click();
}

/** Membuat foto polos di browser, supaya tidak ada berkas gambar tambahan di repository. */
export async function berkasFoto(page: Page, lebar = 3000, tinggi = 2000) {
  const isi = await page.evaluate(
    async ([l, t]) => {
      const kanvas = Object.assign(document.createElement('canvas'), { width: l, height: t });
      const kuas = kanvas.getContext('2d')!;
      for (let i = 0; i < 4000; i++) {
        kuas.fillStyle = `hsl(${(i * 47) % 360} 60% 50%)`;
        kuas.fillRect((i * 97) % l, (i * 61) % t, 90, 60);
      }
      return kanvas.toDataURL('image/jpeg', 0.95).split(',')[1];
    },
    [lebar, tinggi],
  );
  return { name: 'foto.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(isi, 'base64') };
}
