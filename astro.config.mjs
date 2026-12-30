import cloudflare from '@astrojs/cloudflare';
import { cacheCloudflare } from '@astrojs/cloudflare/cache';
import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'server',
  devToolbar: { enabled: false },
  // Sesi admin disimpan di D1 (AUTH-01), jadi penyimpanan KV bawaan tidak dipakai.
  session: false,
  // Hanya skrip buatan situs ini yang boleh berjalan, jadi isian usaha tidak bisa menyisipkan skrip.
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data: blob:",
        "object-src 'none'",
        "base-uri 'none'",
        "form-action 'self'",
      ],
    },
  },
  // CSP menolak font yang ditanam sebagai data URL, jadi font selalu menjadi berkas sendiri.
  vite: {
    build: { assetsInlineLimit: (berkas) => (berkas.endsWith('.woff2') ? false : undefined) },
  },
  // Halaman umum disajikan dari cache Cloudflare tanpa memakai CPU. Aturannya ada di src/middleware.ts.
  cache: { provider: cacheCloudflare() },
  // Foto sudah dikecilkan di HP sebelum diunggah (DATA-02).
  adapter: cloudflare({ imageService: 'passthrough' }),
});
