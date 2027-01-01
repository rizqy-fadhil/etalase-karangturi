import { rapikanWhatsapp, tulisWhatsapp } from './format';

export const CONTOH_PENGGUNA = /^[a-z][a-z0-9]{2,29}$/;

/** Merapikan nama pengguna atau nomor WhatsApp yang diketik. Null bila bukan keduanya. */
export function rapikanIdentitas(teks: string): string | null {
  const nomor = rapikanWhatsapp(teks);
  if (nomor) return nomor;
  const nama = teks.trim().toLowerCase();
  return CONTOH_PENGGUNA.test(nama) ? nama : null;
}

export const identitasWhatsapp = (identitas: string) => /^628\d+$/.test(identitas);
export const identitasGoogle = (identitas: string) => identitas.includes('@');

export const tulisIdentitas = (identitas: string) =>
  identitasWhatsapp(identitas) ? tulisWhatsapp(identitas) : identitas;
