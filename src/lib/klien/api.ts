export interface GalatApi {
  kode: string;
  pesan: string;
  kolom?: Record<string, string>;
}
export type Jawaban<T> = { ok: true; data: T } | { ok: false; galat: GalatApi };

export async function kirimApi<T>(url: string, metode: string, isi: unknown): Promise<Jawaban<T>> {
  let jawaban: Response;
  try {
    jawaban = await fetch(url, {
      method: metode,
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(isi ?? {}),
    });
  } catch {
    return {
      ok: false,
      galat: {
        kode: 'JARINGAN',
        pesan: 'Belum terkirim. Periksa internet, lalu coba lagi. Isian Anda masih ada.',
      },
    };
  }
  const data = (await jawaban.json().catch(() => ({}))) as T & { galat?: GalatApi };
  if (jawaban.ok) return { ok: true, data };
  return {
    ok: false,
    galat: data.galat ?? { kode: 'SERVER', pesan: 'Sedang ada gangguan. Coba lagi sebentar lagi.' },
  };
}

/** Menampilkan pesan di kolomnya masing-masing. Mengembalikan kolom pertama yang salah. */
export function tampilkanGalat(akar: HTMLElement, kolom: Record<string, string>) {
  let pertama: HTMLElement | null = null;
  for (const tempat of akar.querySelectorAll<HTMLElement>('[data-galat]')) {
    const pesan = kolom[tempat.dataset.galat!];
    tempat.textContent = pesan ?? '';
    tempat.hidden = !pesan;
    const isian = akar.querySelector<HTMLElement>(`[aria-describedby~="${tempat.id}"]`);
    if (pesan) isian?.setAttribute('aria-invalid', 'true');
    else isian?.removeAttribute('aria-invalid');
    if (pesan) pertama ??= isian ?? tempat;
  }
  return pertama;
}
