import { rapikanWhatsapp } from '../format';
import { rapikanIdentitas } from '../identitas';
import { periksaSandi, turunkanKunci } from '../sandi';
import { kirimApi, tampilkanGalat } from './api';

const teks = (isi: FormData, nama: string) => String(isi.get(nama) ?? '');

/** Memeriksa isian dan mengubah kata sandi menjadi kunci. Kata sandi aslinya tidak ikut dikirim. */
async function siapkan(form: HTMLFormElement): Promise<{ kolom: Record<string, string> } | { isi: object }> {
  const data = new FormData(form);
  const jenis = form.dataset.akun as 'masuk' | 'buat' | 'ganti';
  const kolom: Record<string, string> = {};
  const identitas =
    jenis === 'ganti'
      ? form.dataset.identitas!
      : (jenis === 'buat' ? rapikanWhatsapp : rapikanIdentitas)(teks(data, 'identitas'));
  const sandi = teks(data, 'sandi');

  if (jenis === 'buat' && !teks(data, 'nama').trim()) kolom.nama = 'Isi nama Anda.';
  if (!identitas) {
    kolom.identitas =
      jenis === 'buat'
        ? 'Isi nomor WhatsApp yang aktif, misalnya 0812 3456 7890.'
        : 'Isi nama pengguna atau nomor WhatsApp yang dipakai mendaftar.';
  }
  if (!sandi) kolom.sandi = 'Isi kata sandi.';
  else if (jenis !== 'masuk') {
    const galat = periksaSandi(sandi, identitas ?? '');
    if (galat) kolom.sandi = galat;
  }
  if (data.has('sandiLama') && !teks(data, 'sandiLama')) kolom.sandiLama = 'Isi kata sandi sekarang.';
  if (data.has('ulang') && teks(data, 'ulang') !== sandi) kolom.ulang = 'Belum sama dengan kata sandi di atas.';
  if (Object.keys(kolom).length || !identitas) return { kolom };

  return {
    isi: {
      identitas,
      nama: teks(data, 'nama'),
      ke: form.dataset.ke,
      kunci: await turunkanKunci(sandi, identitas),
      ...(data.has('sandiLama') && { kunciLama: await turunkanKunci(teks(data, 'sandiLama'), identitas) }),
    },
  };
}

async function kirim(form: HTMLFormElement) {
  const tombol = form.querySelector<HTMLButtonElement>('[type=submit]')!;
  const umum = form.querySelector<HTMLElement>('[data-galat-umum]')!;
  const semula = tombol.textContent;
  const tolak = (kolom: Record<string, string>, pesan = '') => {
    const pertama = tampilkanGalat(form, kolom);
    pertama?.focus();
    umum.textContent = pesan;
    umum.hidden = Boolean(pertama) || !pesan;
    tombol.disabled = false;
    tombol.textContent = semula;
  };
  umum.hidden = true;
  tombol.disabled = true;
  tombol.textContent = 'Sebentar...';
  try {
    const siap = await siapkan(form);
    if ('kolom' in siap) return tolak(siap.kolom);
    const jawaban = await kirimApi<{ ke: string }>(form.dataset.api!, 'POST', siap.isi);
    if (!jawaban.ok) return tolak(jawaban.galat.kolom ?? {}, jawaban.galat.pesan);
    location.assign(jawaban.data.ke);
  } catch {
    tolak({}, 'Browser ini belum bisa dipakai masuk. Perbarui Chrome, lalu coba lagi.');
  }
}

export function pasangIntip(akar: ParentNode = document) {
  for (const tombol of akar.querySelectorAll<HTMLButtonElement>('[data-intip]')) {
    tombol.addEventListener('click', () => {
      const masukan = document.getElementById(tombol.getAttribute('aria-controls')!) as HTMLInputElement;
      const tampil = masukan.type === 'password';
      masukan.type = tampil ? 'text' : 'password';
      tombol.setAttribute('aria-pressed', String(tampil));
    });
  }
}

export function pasangFormAkun() {
  pasangIntip();
  for (const form of document.querySelectorAll<HTMLFormElement>('form[data-akun]')) {
    form.addEventListener('submit', (kejadian) => {
      kejadian.preventDefault();
      void kirim(form);
    });
    form.dataset.siap = '';
  }
}
