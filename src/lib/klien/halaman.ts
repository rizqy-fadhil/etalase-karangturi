let penutup: ReturnType<typeof setTimeout> | undefined;

export function kabari(teks: string) {
  const kotak = document.querySelector<HTMLElement>('[data-kabar]');
  if (!kotak) return;
  kotak.textContent = teks;
  kotak.hidden = false;
  clearTimeout(penutup);
  penutup = setTimeout(() => (kotak.hidden = true), 4000);
}

export async function salin(teks: string) {
  try {
    await navigator.clipboard.writeText(teks);
    return true;
  } catch {
    return false;
  }
}

export function pasangBagikan() {
  for (const tombol of document.querySelectorAll<HTMLButtonElement>('[data-bagikan]')) {
    tombol.addEventListener('click', () => {
      const url = location.origin + location.pathname;
      const title = tombol.dataset.bagikan!;
      if (typeof navigator.share === 'function') {
        // Menutup menu bagikan dianggap gagal oleh browser, jadi tidak perlu pesan.
        void navigator.share({ title, url }).catch(() => undefined);
        return;
      }
      void salin(url).then((berhasil) =>
        kabari(berhasil ? 'Tautan disalin.' : `Salin tautan ini: ${url}`),
      );
    });
  }
}

/** Kembali ke halaman sebelumnya bila masih di situs ini, supaya hasil pencarian tidak hilang. */
export function pasangKembali() {
  const tombol = document.querySelector<HTMLAnchorElement>('[data-kembali]');
  tombol?.addEventListener('click', (kejadian) => {
    if (history.length < 2 || !document.referrer.startsWith(`${location.origin}/`)) return;
    kejadian.preventDefault();
    history.back();
  });
}
