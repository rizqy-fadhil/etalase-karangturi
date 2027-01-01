import { kirimApi, tampilkanGalat } from './api';
import { kabari, salin } from './halaman';
import { rapikanIdentitas } from '../identitas';
import { buatSandiSementara, turunkanKunci } from '../sandi';

interface Hasil {
  id?: string;
  /** Judul layar setelah berhasil. */
  judul?: string;
  halaman?: string;
  kirim?: { pesan: string; tautan: string };
  nama?: string;
  identitas?: string;
}

/** Menampilkan pesan siap kirim, lalu menjalankan `lanjut` setelah ditutup. */
function siapKirim(hasil: Hasil, kirim: NonNullable<Hasil['kirim']>, lanjut: () => void) {
  const dialog = document.querySelector<HTMLDialogElement>('#siap-kirim')!;
  dialog.querySelector('h2')!.textContent = hasil.judul ?? 'Tersimpan';
  const halaman = dialog.querySelector<HTMLAnchorElement>('[data-halaman]')!;
  halaman.hidden = !hasil.halaman;
  if (hasil.halaman) halaman.href = hasil.halaman;
  dialog.querySelector('textarea')!.value = kirim.pesan;
  dialog.querySelector<HTMLAnchorElement>('[data-wa]')!.href = kirim.tautan;
  dialog.querySelector<HTMLButtonElement>('[data-salin-pesan]')!.onclick = (kejadian) => {
    const tombol = kejadian.currentTarget as HTMLButtonElement;
    void salin(kirim.pesan).then((berhasil) => {
      if (!berhasil) dialog.querySelector('textarea')!.select();
      tombol.textContent = berhasil ? 'Sudah disalin' : 'Salin dari kotak di atas';
    });
  };
  // Tombol Esc tidak menutup, supaya pesan yang belum dikirim tidak hilang tanpa sengaja.
  dialog.oncancel = (kejadian) => kejadian.preventDefault();
  dialog.onclose = lanjut;
  dialog.showModal();
}

/** Kata sandi sementara hanya tampil di sini. Server tidak pernah menerimanya, jadi tidak bisa dilihat lagi. */
function akunSiap({ nama, identitas }: Hasil, sandi: string, lanjut: () => void) {
  const dialog = document.querySelector<HTMLDialogElement>('#akun-siap')!;
  const isi = (nama: string, teks: string) => (dialog.querySelector(`[data-${nama}]`)!.textContent = teks);
  isi('judul', `Akun ${nama} siap dipakai`);
  isi('identitas', identitas!);
  isi('sandi', sandi);
  dialog.querySelector<HTMLButtonElement>('[data-salin]')!.onclick = (kejadian) => {
    const tombol = kejadian.currentTarget as HTMLButtonElement;
    const teks = `Nama pengguna: ${identitas}\nKata sandi sementara: ${sandi}\nMasuk di: ${location.origin}/masuk`;
    void salin(teks).then((berhasil) => (tombol.textContent = berhasil ? 'Sudah disalin' : 'Salin manual dari tulisan di atas'));
  };
  dialog.oncancel = (kejadian) => kejadian.preventDefault();
  dialog.onclose = lanjut;
  dialog.showModal();
}

async function jalankan(form: HTMLFormElement) {
  const tombol = form.querySelector<HTMLButtonElement>('[type=submit]')!;
  const umum = form.querySelector<HTMLElement>('[data-galat-umum]')!;
  const isi: Record<string, unknown> = {
    ...(JSON.parse(form.dataset.isi ?? '{}') as object),
    ...Object.fromEntries(new FormData(form)),
  };
  tombol.disabled = true;
  umum.hidden = true;
  let sandi = '';
  if (form.dataset.sandi !== undefined) {
    const pemilik = form.dataset.sandi === 'true' ? rapikanIdentitas(String(isi.identitas)) : form.dataset.sandi;
    sandi = buatSandiSementara();
    if (pemilik) isi.kunci = await turunkanKunci(sandi, pemilik);
  }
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
  const { kirim } = jawaban.data;
  if (kirim) {
    const isiSandi = (teks: string) => teks.replace('{sandi}', sandi).replace(encodeURIComponent('{sandi}'), sandi);
    siapKirim(jawaban.data, { pesan: isiSandi(kirim.pesan), tautan: isiSandi(kirim.tautan) }, lanjut);
  } else if (sandi) akunSiap(jawaban.data, sandi, lanjut);
  else lanjut();
}

export function pasangAdmin() {
  for (const tombol of document.querySelectorAll<HTMLButtonElement>('[data-buka]')) {
    tombol.addEventListener('click', () => {
      tombol.closest('dialog')?.close();
      document.querySelector<HTMLDialogElement>(`#${tombol.dataset.buka}`)?.showModal();
    });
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
  if (kabar === 'sandi') kabari('Kata sandi baru tersimpan.');
}
