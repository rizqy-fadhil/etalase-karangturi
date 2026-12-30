import type { HasilImpor, JenisImpor } from '../data/impor';
import { bacaSpreadsheet, type UsahaImpor } from '../usaha/spreadsheet';
import { kirimApi } from './api';

const JENIS: Record<JenisImpor, { teks: string; warna: string }> = {
  baru: { teks: 'Baru', warna: 'hijau' },
  berubah: { teks: 'Berubah', warna: 'biru' },
  sama: { teks: 'Tidak berubah', warna: 'abu' },
  ganda: { teks: 'Ganda, dilewati', warna: 'kuning' },
  salah: { teks: 'Perlu diperbaiki', warna: 'merah' },
};
const cari = <T extends HTMLElement>(pilih: string) => document.querySelector<T>(pilih)!;

export function pasangImpor() {
  const berkas = cari<HTMLInputElement>('[data-berkas]');
  const galat = cari('[data-galat-impor]');
  const pratinjau = cari('[data-pratinjau]');
  const daftar = cari<HTMLUListElement>('[data-daftar]');
  const tombol = cari<HTMLButtonElement>('[data-simpan-impor]');
  let siap: UsahaImpor[] = [];

  const kabarGalat = (pesan: string) => {
    galat.textContent = pesan;
    galat.hidden = !pesan;
  };

  function tampilkan(hasil: HasilImpor[]) {
    daftar.replaceChildren(
      ...hasil.map(({ baris, nama, jenis, pesan, beda }) => {
        const salinan = cari<HTMLTemplateElement>('template[data-contoh]').content.cloneNode(true) as DocumentFragment;
        salinan.querySelector('strong')!.textContent = nama;
        const lencana = salinan.querySelector('.lencana')!;
        lencana.textContent = JENIS[jenis].teks;
        lencana.classList.add(JENIS[jenis].warna);
        salinan.querySelector('[data-baris]')!.textContent = `Baris ${baris}`;
        const rincian = [
          ...pesan,
          ...beda.map((b) => `${b.judul}: ${b.sebelum ?? 'tidak ada'} menjadi ${b.sesudah ?? 'tidak ada'}`),
        ];
        const tempat = salinan.querySelector('ul')!;
        for (const teks of rincian) {
          tempat.appendChild(document.createElement('li')).textContent = teks;
        }
        return salinan;
      }),
    );
    const jumlah = (jenis: JenisImpor) => hasil.filter((h) => h.jenis === jenis).length;
    cari('[data-ringkasan]').textContent =
      `${jumlah('baru')} baru, ${jumlah('berubah')} berubah, ${jumlah('sama')} tidak berubah, ${jumlah('ganda')} ganda, ${jumlah('salah')} perlu diperbaiki.`;
  }

  berkas.addEventListener('change', async () => {
    const satu = berkas.files?.[0];
    pratinjau.hidden = true;
    kabarGalat('');
    if (!satu) return;
    if (/\.xlsx?$/i.test(satu.name)) return kabarGalat('Berkas Excel perlu disimpan sebagai CSV dulu.');
    const hasil = bacaSpreadsheet(await satu.text());
    if ('galat' in hasil) return kabarGalat(hasil.galat);
    const jawaban = await kirimApi<{ hasil: HasilImpor[] }>('/api/admin/impor?pratinjau=1', 'POST', { daftar: hasil.usaha });
    if (!jawaban.ok) return kabarGalat(jawaban.galat.pesan);
    const nomor = new Set(
      jawaban.data.hasil.filter((h) => h.jenis === 'baru' || h.jenis === 'berubah').map((h) => h.baris),
    );
    siap = hasil.usaha.filter((usaha) => nomor.has(usaha.baris));
    tampilkan(jawaban.data.hasil);
    tombol.textContent = `Simpan ${siap.length} usaha`;
    tombol.hidden = !siap.length;
    pratinjau.hidden = false;
    pratinjau.querySelector('h2')!.focus();
  });

  tombol.addEventListener('click', async () => {
    tombol.disabled = true;
    berkas.disabled = true;
    kabarGalat('');
    const jumlah = siap.length;
    // Disimpan satu per satu supaya tidak melewati batas database, dan bisa dilanjutkan bila putus.
    while (siap.length) {
      tombol.textContent = `Menyimpan ${jumlah - siap.length + 1} dari ${jumlah}...`;
      const jawaban = await kirimApi<HasilImpor>('/api/admin/impor', 'POST', { usaha: siap[0] });
      if (!jawaban.ok) {
        kabarGalat(`${siap[0].isi.nama as string}: ${jawaban.galat.pesan}`);
        tombol.disabled = false;
        tombol.textContent = `Lanjutkan, sisa ${siap.length} usaha`;
        galat.scrollIntoView({ block: 'center' });
        return;
      }
      siap.shift();
    }
    location.href = '/admin/umkm?kabar=tersimpan';
  });
}
