import cloudflare from '@astrojs/cloudflare';
import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'server',
  // Sesi admin disimpan di D1 (AUTH-01), jadi penyimpanan KV bawaan tidak dipakai.
  session: false,
  // Foto sudah dikecilkan di HP sebelum diunggah (DATA-02).
  adapter: cloudflare({ imageService: 'passthrough' }),
});
