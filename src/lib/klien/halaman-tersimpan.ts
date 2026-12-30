import { bacaTersimpan, pasangTombolSimpan, selaraskan } from './tersimpan';

const bagian = (nama: string) => document.querySelector<HTMLElement>(`[data-${nama}]`)!;

export async function muatTersimpan() {
  await selaraskan();
  const slug = bacaTersimpan();
  const daftar = bagian('daftar');
  bagian('kosong').hidden = slug.length > 0;
  bagian('gagal').hidden = true;
  bagian('info').hidden = !slug.length || document.cookie.includes('masuk=1');
  bagian('ulang').onclick = () => void muatTersimpan();
  daftar.hidden = !slug.length;
  if (!slug.length) return;

  try {
    const jawaban = await fetch(`/tersimpan/daftar?slug=${encodeURIComponent(slug.join(','))}`);
    if (!jawaban.ok) throw new Error(String(jawaban.status));
    // Isi ini dirender server dari templat Astro, jadi teks usaha sudah aman.
    daftar.innerHTML = await jawaban.text();
    pasangTombolSimpan(daftar);
  } catch {
    daftar.hidden = true;
    bagian('info').hidden = true;
    bagian('gagal').hidden = false;
  }
}
