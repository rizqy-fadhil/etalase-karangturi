import cloudflare from '@astrojs/cloudflare';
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
  // Foto sudah dikecilkan di HP sebelum diunggah (DATA-02).
  adapter: cloudflare({ imageService: 'passthrough' }),
});
