/**
 * Pencarian berjalan di HP dan katanya ditulis setelah tanda #, yang tidak dikirim ke server.
 * Jadi semua pencarian memakai satu halaman dari cache. Tanpa JavaScript, formulir tetap
 * membuka `/jelajahi?q=` yang disaring server.
 */
const AWAL = '#cari=';

function bacaCari() {
  if (!location.hash.startsWith(AWAL)) return '';
  try {
    return decodeURIComponent(location.hash.slice(AWAL.length)).slice(0, 60);
  } catch {
    return '';
  }
}

const tulisCari = (cari: string) => (cari ? AWAL + encodeURIComponent(cari) : '');

export function pasangKolomCari() {
  for (const form of document.querySelectorAll<HTMLFormElement>('form[role="search"]')) {
    form.addEventListener('submit', (kejadian) => {
      kejadian.preventDefault();
      const isi = new FormData(form);
      const cari = String(isi.get('q')).trim();
      const kategori = isi.get('kategori');
      const saring = kategori ? `?${new URLSearchParams({ kategori: String(kategori) })}` : '';
      form.querySelector('input')?.blur();
      const tujuan = new URL(`${form.action}${saring}${tulisCari(cari)}`);
      if (tujuan.href !== location.href) location.assign(tujuan);
    });
  }
}

export function pasangSaringan() {
  const hasil = document.querySelector<HTMLElement>('[data-hasil]');
  const kosong = document.querySelector<HTMLElement>('[data-kosong]');
  const kolom = document.querySelector<HTMLInputElement>('form[role="search"] input[type="search"]');
  if (!hasil || !kosong || !kolom) return;
  const jumlah = hasil.querySelector('[data-jumlah]')!;
  const usaha = [...hasil.querySelectorAll<HTMLElement>('[data-cari]')];
  const judul = document.title;

  const saring = (cari: string) => {
    // Aturannya sama dengan `daftarUsaha`: setiap kata harus cocok, paling banyak lima kata.
    const kata = cari.toLowerCase().split(/\s+/).filter(Boolean).slice(0, 5);
    let cocok = 0;
    for (const u of usaha) {
      u.hidden = !kata.every((k) => u.dataset.cari!.includes(k));
      if (!u.hidden) cocok++;
    }
    jumlah.textContent = `${cocok} usaha`;
    hasil.hidden = !cocok;
    kosong.hidden = cocok > 0;
    kosong.querySelector('[data-kata]')!.textContent = cari;
    document.title = cari ? `Hasil untuk "${cari}"` : judul;
    for (const pil of document.querySelectorAll<HTMLAnchorElement>('[data-kategori] a')) {
      pil.hash = tulisCari(cari);
    }
  };
  const dariAlamat = () => {
    kolom.value = bacaCari();
    saring(kolom.value.trim());
  };

  kolom.addEventListener('input', () => {
    const cari = kolom.value.trim();
    history.replaceState(null, '', location.pathname + location.search + tulisCari(cari));
    saring(cari);
  });
  addEventListener('hashchange', dariAlamat);
  dariAlamat();
}
