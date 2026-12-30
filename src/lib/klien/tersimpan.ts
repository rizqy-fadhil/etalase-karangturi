const KUNCI = 'etalase:tersimpan';

export function bacaTersimpan(): string[] {
  try {
    const isi: unknown = JSON.parse(localStorage.getItem(KUNCI) ?? '[]');
    return Array.isArray(isi) ? isi.filter((slug): slug is string => typeof slug === 'string') : [];
  } catch {
    return [];
  }
}

/** Mengembalikan false bila browser tidak mengizinkan penyimpanan. */
export function tulisTersimpan(slug: string[]): boolean {
  try {
    localStorage.setItem(KUNCI, JSON.stringify([...new Set(slug)].slice(0, 200)));
    return true;
  } catch {
    return false;
  }
}

/** Mengirim perubahan ke akun bila pengunjung sedang masuk. Gagal tidak mengganggu. */
function samakanAkun(slug: string, simpan: boolean) {
  if (!document.cookie.includes('masuk=1')) return;
  void fetch('/api/tersimpan', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(simpan ? { tambah: [slug] } : { hapus: [slug] }),
    keepalive: true,
  }).catch(() => undefined);
}

function tampilkan(tombol: HTMLButtonElement, tersimpan: boolean) {
  tombol.setAttribute('aria-pressed', String(tersimpan));
}

export function pasangTombolSimpan(akar: Document | HTMLElement = document) {
  const daftar = bacaTersimpan();
  for (const tombol of akar.querySelectorAll<HTMLButtonElement>('[data-simpan]')) {
    if (tombol.dataset.siap) continue;
    tombol.dataset.siap = '1';
    const slug = tombol.dataset.simpan!;
    tampilkan(tombol, daftar.includes(slug));
    tombol.addEventListener('click', () => {
      const kini = bacaTersimpan();
      const simpan = !kini.includes(slug);
      if (!tulisTersimpan(simpan ? [slug, ...kini] : kini.filter((s) => s !== slug))) return;
      tampilkan(tombol, simpan);
      samakanAkun(slug, simpan);
    });
  }
}
