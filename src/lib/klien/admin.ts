import { kirimApi, tampilkanGalat } from './api';
import { kabari, salin } from './halaman';

interface Hasil {
  id?: string;
  kirim?: { pesan: string; tautan: string };
}

/** Menampilkan pesan siap kirim, lalu menjalankan `lanjut` setelah ditutup. */
function siapKirim(kirim: NonNullable<Hasil['kirim']>, lanjut: () => void) {
  const dialog = document.querySelector<HTMLDialogElement>('#siap-kirim')!;
  dialog.querySelector('textarea')!.value = kirim.pesan;
  dialog.querySelector<HTMLAnchorElement>('[data-wa]')!.href = kirim.tautan;
  dialog.querySelector<HTMLElement>('[data-peringatan]')!.hidden = !kirim.pesan.includes('/ubah/');
  dialog.querySelector<HTMLButtonElement>('[data-salin-pesan]')!.onclick = (kejadian) => {
    const tombol = kejadian.currentTarget as HTMLButtonElement;
    void salin(kirim.pesan).then((berhasil) => {
      if (!berhasil) dialog.querySelector('textarea')!.select();
      tombol.textContent = berhasil ? 'Sudah disalin' : 'Salin dari kotak di atas';
    });
  };
  // Tombol Esc tidak menutup, supaya tautan sekali tampil tidak hilang tanpa sengaja.
  dialog.oncancel = (kejadian) => kejadian.preventDefault();
  dialog.onclose = lanjut;
  dialog.showModal();
}

async function jalankan(form: HTMLFormElement) {
  const tombol = form.querySelector<HTMLButtonElement>('[type=submit]')!;
  const umum = form.querySelector<HTMLElement>('[data-galat-umum]')!;
  const isi = {
    ...(JSON.parse(form.dataset.isi ?? '{}') as object),
    ...Object.fromEntries(new FormData(form)),
  };
  tombol.disabled = true;
  umum.hidden = true;
  const jawaban = await kirimApi<Hasil>(form.dataset.api!, form.dataset.metode!, isi);
  tombol.disabled = false;
  if (!jawaban.ok) {
    const kolom = jawaban.galat.kolom ?? {};
    const pertama = tampilkanGalat(form, kolom);
    pertama?.focus();
    umum.textContent = jawaban.galat.pesan;
    umum.hidden = Boolean(pertama);
    return;
  }
  form.closest('dialog')?.close();
  const lanjut = () => {
    if (form.dataset.lalu) location.href = form.dataset.lalu;
    else location.reload();
  };
  if (jawaban.data.kirim) siapKirim(jawaban.data.kirim, lanjut);
  else lanjut();
}

export function pasangAdmin() {
  for (const tombol of document.querySelectorAll<HTMLButtonElement>('[data-buka]')) {
    tombol.addEventListener('click', () =>
      document.querySelector<HTMLDialogElement>(`#${tombol.dataset.buka}`)?.showModal(),
    );
  }
  for (const tombol of document.querySelectorAll<HTMLButtonElement>('[data-tutup]')) {
    tombol.addEventListener('click', () => tombol.closest('dialog')?.close());
  }
  for (const form of document.querySelectorAll<HTMLFormElement>('form[data-api]')) {
    form.addEventListener('submit', (kejadian) => {
      kejadian.preventDefault();
      void jalankan(form);
    });
  }
  const kabar = new URL(location.href).searchParams.get('kabar');
  if (kabar === 'tersimpan') kabari('Perubahan tersimpan.');
}
