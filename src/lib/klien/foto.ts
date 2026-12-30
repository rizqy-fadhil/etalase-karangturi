import { BATAS_FOTO, type UntukFoto } from '../foto';

const SISI = { usaha: { besar: 1280, kecil: 480 }, produk: { besar: 800, kecil: 320 } } as const;

export class FotoGagal extends Error {}

function keBase64(isi: Blob) {
  return new Promise<string>((selesai, gagal) => {
    const pembaca = new FileReader();
    pembaca.onload = () => selesai(String(pembaca.result).split(',')[1] ?? '');
    pembaca.onerror = () => gagal(new FotoGagal('Foto tidak bisa dibaca. Pilih foto lain.'));
    pembaca.readAsDataURL(isi);
  });
}

async function kecilkan(gambar: ImageBitmap, sisi: number, batas: number): Promise<Blob> {
  // Kualitas diturunkan lebih dulu, lalu ukurannya, sampai muat.
  for (let lebar = sisi; lebar >= sisi / 4; lebar = Math.round(lebar * 0.8)) {
    const skala = Math.min(1, lebar / Math.max(gambar.width, gambar.height));
    const kanvas = document.createElement('canvas');
    kanvas.width = Math.max(1, Math.round(gambar.width * skala));
    kanvas.height = Math.max(1, Math.round(gambar.height * skala));
    const kuas = kanvas.getContext('2d');
    if (!kuas) break;
    kuas.fillStyle = '#fff';
    kuas.fillRect(0, 0, kanvas.width, kanvas.height);
    kuas.drawImage(gambar, 0, 0, kanvas.width, kanvas.height);
    for (const mutu of [0.82, 0.7, 0.58]) {
      const hasil = await new Promise<Blob | null>((selesai) =>
        kanvas.toBlob(selesai, 'image/jpeg', mutu),
      );
      if (hasil && hasil.size <= batas) return hasil;
    }
  }
  throw new FotoGagal('Foto tidak bisa dikecilkan. Pilih foto lain.');
}

/** Mengecilkan foto di HP, membuang metadata, lalu mengunggahnya. Mengembalikan ID foto. */
export async function unggahFoto(berkas: File, untuk: UntukFoto): Promise<string> {
  let gambar: ImageBitmap;
  try {
    gambar = await createImageBitmap(berkas, { imageOrientation: 'from-image' });
  } catch {
    throw new FotoGagal('Berkas ini bukan foto yang bisa dibuka. Pilih foto JPEG atau PNG.');
  }
  const [besar, kecil] = await Promise.all([
    kecilkan(gambar, SISI[untuk].besar, BATAS_FOTO[untuk].besar).then(keBase64),
    kecilkan(gambar, SISI[untuk].kecil, BATAS_FOTO[untuk].kecil).then(keBase64),
  ]);
  gambar.close();

  let jawaban: Response;
  try {
    jawaban = await fetch('/api/foto', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ untuk, besar, kecil }),
    });
  } catch {
    throw new FotoGagal('Foto belum terunggah. Periksa internet, lalu coba lagi.');
  }
  const hasil = (await jawaban.json().catch(() => ({}))) as { id?: string; galat?: { pesan: string } };
  if (!jawaban.ok || !hasil.id) {
    throw new FotoGagal(hasil.galat?.pesan ?? 'Foto belum terunggah. Coba lagi.');
  }
  return hasil.id;
}
