import { TABEL_CADANGAN } from '../data/cadangan';

export function pasangCadangan() {
  const tombol = document.querySelector<HTMLButtonElement>('[data-cadangan]')!;
  const kemajuan = document.querySelector<HTMLElement>('[data-kemajuan-cadangan]')!;

  tombol.addEventListener('click', async () => {
    tombol.disabled = true;
    kemajuan.hidden = false;
    const waktu = new Date().toISOString();
    const isi: Record<string, unknown[]> = {};
    let jumlah = 0;
    try {
      for (const tabel of TABEL_CADANGAN) {
        isi[tabel] = [];
        for (let setelah: number | null = 0; setelah !== null; ) {
          const jawaban = await fetch(`/api/admin/cadangan?tabel=${tabel}&setelah=${setelah}`);
          if (!jawaban.ok) throw new Error(String(jawaban.status));
          const { baris, lanjut } = (await jawaban.json()) as { baris: unknown[]; lanjut: number | null };
          isi[tabel].push(...baris);
          setelah = lanjut;
          jumlah += baris.length;
          kemajuan.textContent = `Mengumpulkan data, ${jumlah} baris...`;
        }
      }
      const url = URL.createObjectURL(
        new Blob([JSON.stringify({ versi: 1, waktu, tabel: isi })], { type: 'application/json' }),
      );
      Object.assign(document.createElement('a'), {
        href: url,
        download: `cadangan-etalase-${waktu.slice(0, 10)}.json`,
      }).click();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
      kemajuan.textContent = `Cadangan selesai: ${isi.usaha.length} usaha, ${isi.produk.length} produk, ${isi.foto.length} foto.`;
    } catch {
      kemajuan.textContent = 'Cadangan belum selesai. Periksa internet, lalu coba lagi.';
    }
    tombol.disabled = false;
  });
}
