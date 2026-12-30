import { bindings, defineConfig } from 'cf/config';

// ID tetap untuk database lokal. Dipakai juga oleh `npm run db:migrate`.
const DB_LOKAL = '00000000-0000-4000-8000-000000000001';

export default defineConfig(({ mode }) => {
  const produksi = mode === 'production';
  const nama = produksi ? 'etalase-karangturi' : 'etalase-karangturi-uji';

  return {
    worker: {
      name: nama,
      compatibilityDate: '2026-12-01',
      env: {
        DB: bindings.d1(mode === 'development' ? { id: DB_LOKAL } : { name: nama }),
        // Membuka endpoint percobaan ENV-01. Selalu mati di produksi.
        PERCOBAAN: bindings.text(produksi ? 'mati' : 'nyala'),
      },
      observability: { enabled: true },
    },
  };
});
