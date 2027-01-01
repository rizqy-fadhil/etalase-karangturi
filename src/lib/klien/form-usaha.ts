import { alamatFoto } from '../foto';
import { rupiah } from '../format';
import { BATAS } from '../konstanta';
import { bacaHarga, periksaIsi } from '../usaha/validasi';
import { kirimApi, tampilkanGalat } from './api';
import { FotoGagal, unggahFoto } from './foto';

interface ProdukIsian {
  nama: string;
  harga: string;
  satuan: string | null;
  fotoId: string | null;
}
interface Draf {
  langkah: number;
  kolom: [string, string][];
  foto: string[];
  produk: ProdukIsian[];
}

const URUTAN_LANGKAH = (kunci: string) =>
  /^(foto|setuju)$/.test(kunci) ? 3 : kunci.startsWith('produk') ? 2 : 1;

export function pasangFormUsaha(form: HTMLFormElement) {
  const cari = <T extends HTMLElement>(pilih: string, akar: HTMLElement | DocumentFragment = form) =>
    akar.querySelector<T>(pilih)!;
  const { api, metode, versi, draf, lalu } = form.dataset;
  const berlangkah = form.dataset.berlangkah !== undefined;
  const daftarProduk = cari<HTMLOListElement>('[data-daftar-produk]');
  const daftarFoto = cari<HTMLUListElement>('[data-daftar-foto]');
  const tombolKirim = cari<HTMLButtonElement>('[type=submit]');
  const galatUmum = cari('[data-galat-umum]');
  let foto: string[] = [];
  let langkah = 1;
  let mengunggah = 0;
  let nomorProduk = 0;
  let berubah = false;

  // Isian -------------------------------------------------------------

  function bacaJam() {
    const data = new FormData(form);
    const cara = data.get('caraJam');
    if (cara === 'sama') {
      const hari = new Set(data.getAll('hari').map(Number));
      const rentang = [data.get('buka'), data.get('tutup')];
      return Array.from({ length: 7 }, (_, i) => (hari.has(i) ? rentang : null));
    }
    if (cara === 'beda') {
      return Array.from({ length: 7 }, (_, i) =>
        data.has(`buka-${i}-ya`) ? [data.get(`buka-${i}`), data.get(`tutup-${i}`)] : null,
      );
    }
    return null;
  }

  const bacaProduk = (): ProdukIsian[] =>
    [...daftarProduk.children].map((baris) => {
      const nilai = (nama: string) => cari<HTMLInputElement>(`[data-isi=${nama}]`, baris as HTMLElement).value;
      return {
        nama: nilai('nama'),
        harga: nilai('harga'),
        satuan: nilai('satuan'),
        fotoId: (baris as HTMLElement).dataset.foto || null,
      };
    });

  function bacaIsi() {
    const data = new FormData(form);
    return {
      ...Object.fromEntries(data),
      metodeBayar: data.getAll('metodeBayar'),
      jamBuka: bacaJam(),
      foto,
      // Harga yang tidak terbaca dikirim apa adanya supaya ditolak dengan pesan di kolomnya.
      produk: bacaProduk().map((p) => ({ ...p, harga: bacaHarga(p.harga) ?? (p.harga.trim() || null) })),
    };
  }

  // Draf ----------------------------------------------------------------

  function simpanDraf() {
    berubah = true;
    if (!draf) return;
    const kolom = [...new FormData(form)].filter(
      (isi): isi is [string, string] => typeof isi[1] === 'string' && isi[0] !== 'setuju',
    );
    try {
      localStorage.setItem(draf, JSON.stringify({ langkah, kolom, foto, produk: bacaProduk() } satisfies Draf));
    } catch {
      // Penyimpanan penuh atau dimatikan. Formulir tetap bisa dipakai.
    }
  }

  function hapusDraf() {
    berubah = false;
    try {
      if (draf) localStorage.removeItem(draf);
    } catch {
      // Tidak ada yang perlu dihapus.
    }
  }

  function bacaDraf(): Draf | null {
    try {
      return draf ? (JSON.parse(localStorage.getItem(draf) ?? 'null') as Draf | null) : null;
    } catch {
      return null;
    }
  }

  function pasangDraf(isi: Draf) {
    for (const masukan of form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[name]')) {
      if (masukan.name === 'setuju') continue;
      const nilai = isi.kolom.filter(([nama]) => nama === masukan.name).map(([, n]) => n);
      if (masukan instanceof HTMLInputElement && /^(radio|checkbox)$/.test(masukan.type)) {
        masukan.checked = nilai.includes(masukan.value);
      } else if (nilai.length) masukan.value = nilai[0];
    }
  }

  // Foto ------------------------------------------------------------------

  async function unggah(berkas: File, untuk: 'usaha' | 'produk', teks: HTMLElement, galat: HTMLElement) {
    const semula = teks.textContent;
    teks.textContent = 'Mengunggah foto...';
    galat.hidden = true;
    mengunggah++;
    try {
      return await unggahFoto(berkas, untuk);
    } catch (sebab) {
      galat.textContent = sebab instanceof FotoGagal ? sebab.message : 'Foto belum terunggah. Coba lagi.';
      galat.hidden = false;
      return null;
    } finally {
      mengunggah--;
      teks.textContent = semula;
    }
  }

  function tampilkanFoto() {
    daftarFoto.replaceChildren(
      ...foto.map((id) => {
        const salinan = cari<HTMLTemplateElement>('[data-contoh-foto]').content.cloneNode(true) as DocumentFragment;
        cari<HTMLImageElement>('img', salinan).src = alamatFoto(id);
        cari('button', salinan).addEventListener('click', () => {
          foto = foto.filter((lain) => lain !== id);
          tampilkanFoto();
          simpanDraf();
        });
        return salinan;
      }),
    );
    cari('[data-tambah-foto]').hidden = foto.length >= BATAS.fotoUsaha;
  }

  cari<HTMLInputElement>('[data-foto-usaha]').addEventListener('change', async (kejadian) => {
    const masukan = kejadian.currentTarget as HTMLInputElement;
    const berkas = [...(masukan.files ?? [])].slice(0, BATAS.fotoUsaha - foto.length);
    masukan.disabled = true;
    for (const satu of berkas) {
      const id = await unggah(satu, 'usaha', cari('[data-tambah-foto] [data-teks-foto]'), cari('[data-galat=foto]'));
      if (id) foto.push(id);
      tampilkanFoto();
      simpanDraf();
    }
    masukan.value = '';
    masukan.disabled = false;
  });

  // Produk -------------------------------------------------------------

  function urutkanNomor() {
    [...daftarProduk.children].forEach((baris, i) => {
      cari('[data-nomor]', baris as HTMLElement).textContent = `Produk ${i + 1}`;
      cari('[data-buang-produk]', baris as HTMLElement).setAttribute('aria-label', `Hapus produk ${i + 1}`);
    });
    cari('[data-tambah-produk]').hidden = daftarProduk.children.length >= BATAS.produk;
  }

  function tambahProduk(isi?: ProdukIsian) {
    const salinan = cari<HTMLTemplateElement>('[data-contoh-produk]').content.cloneNode(true) as DocumentFragment;
    const baris = cari<HTMLLIElement>('li', salinan);
    const nomor = ++nomorProduk;
    for (const masukan of baris.querySelectorAll<HTMLInputElement>('[data-isi]')) {
      const nama = masukan.dataset.isi as 'nama' | 'harga' | 'satuan';
      masukan.id = `produk-${nomor}-${nama}`;
      masukan.value = isi?.[nama] ?? '';
      const kotak = masukan.closest('.isian')!;
      kotak.querySelector('label')!.htmlFor = masukan.id;
      const galat = kotak.querySelector<HTMLElement>('.galat')!;
      galat.id = `${masukan.id}-galat`;
      masukan.setAttribute('aria-describedby', galat.id);
      if (nama === 'harga') {
        masukan.addEventListener('blur', () => {
          const harga = bacaHarga(masukan.value);
          if (typeof harga === 'number') masukan.value = rupiah(harga);
        });
      }
    }

    const gambar = cari<HTMLImageElement>('img', baris);
    const teks = cari('[data-teks-foto]', baris);
    const kabarFoto = cari('[data-kabar-foto]', baris);
    const buangFoto = cari<HTMLButtonElement>('[data-buang-foto]', baris);
    const pasangFoto = (id: string | null) => {
      cari<HTMLInputElement>('[data-foto-produk]', baris).title = id ? 'Ganti foto' : 'Tambah foto';
      baris.dataset.foto = id ?? '';
      if (id) gambar.src = alamatFoto(id);
      gambar.hidden = !id;
      buangFoto.hidden = !id;
      teks.textContent = id ? 'Ganti foto' : 'Tambah foto produk';
    };
    buangFoto.setAttribute('aria-label', 'Hapus foto produk');
    buangFoto.addEventListener('click', () => {
      pasangFoto(null);
      simpanDraf();
    });
    pasangFoto(isi?.fotoId ?? null);
    cari<HTMLInputElement>('[data-foto-produk]', baris).addEventListener('change', async (kejadian) => {
      const masukan = kejadian.currentTarget as HTMLInputElement;
      const berkas = masukan.files?.[0];
      if (!berkas) return;
      kabarFoto.textContent = 'Mengunggah foto...';
      kabarFoto.hidden = false;
      const id = await unggah(berkas, 'produk', teks, cari('[data-galat-foto]', baris));
      kabarFoto.hidden = true;
      masukan.value = '';
      if (id) pasangFoto(id);
      simpanDraf();
    });
    cari('[data-buang-produk]', baris).addEventListener('click', () => {
      baris.remove();
      urutkanNomor();
      simpanDraf();
      cari('[data-tambah-produk]').focus();
    });
    daftarProduk.appendChild(salinan);
    urutkanNomor();
    return baris;
  }

  cari('[data-tambah-produk]').addEventListener('click', () => {
    cari('[data-isi=nama]', tambahProduk()).focus();
    simpanDraf();
  });

  // Galat ----------------------------------------------------------------

  function tampilkan(galat: Record<string, string>) {
    const kolom: Record<string, string> = {};
    const produk = new Map<HTMLElement, string>();
    for (const [kunci, pesan] of Object.entries(galat)) {
      const [awal, nomor, nama] = kunci.split('.');
      if (awal === 'jamBuka') kolom.jamBuka = pesan;
      else if (awal === 'produk' && nomor) {
        const baris = daftarProduk.children[Number(nomor)] as HTMLElement | undefined;
        const tempat = baris?.querySelector<HTMLElement>(`[data-isi=${nama}]`);
        if (tempat) produk.set(tempat, pesan);
        else kolom.produk = pesan;
      } else kolom[kunci] = pesan;
    }
    let pertama = tampilkanGalat(form, kolom);
    for (const masukan of daftarProduk.querySelectorAll<HTMLElement>('[data-isi]')) {
      const pesan = produk.get(masukan);
      const tempat = masukan.closest('.isian')!.querySelector<HTMLElement>('.galat')!;
      tempat.textContent = pesan ?? '';
      tempat.hidden = !pesan;
      if (!pesan) {
        masukan.removeAttribute('aria-invalid');
        continue;
      }
      masukan.setAttribute('aria-invalid', 'true');
      if (!pertama || masukan.compareDocumentPosition(pertama) & Node.DOCUMENT_POSITION_FOLLOWING) {
        pertama = masukan;
      }
    }
    if (pertama instanceof HTMLFieldSetElement) pertama = pertama.querySelector('input');
    pertama?.focus({ preventScroll: true });
    pertama?.scrollIntoView({ block: 'center' });
  }

  const kabarUmum = (pesan: string) => {
    galatUmum.textContent = pesan;
    galatUmum.hidden = !pesan;
  };

  // Langkah --------------------------------------------------------------

  function bukaLangkah(ke: number) {
    langkah = ke;
    for (const bagian of form.querySelectorAll<HTMLElement>('[data-langkah]')) {
      bagian.hidden = berlangkah && Number(bagian.dataset.langkah) !== ke;
    }
    tombolKirim.textContent = berlangkah && ke < 3 ? 'Lanjut' : tombolKirim.dataset.teksKirim!;
    form.dataset.kini = String(ke);
    document.dispatchEvent(new CustomEvent('langkah', { detail: ke }));
    kabarUmum('');
    window.scrollTo(0, 0);
  }

  if (berlangkah) {
    // Tombol kembali HP membuka langkah sebelumnya, bukan meninggalkan formulir.
    addEventListener('popstate', (kejadian) => {
      bukaLangkah((kejadian.state as { langkah?: number } | null)?.langkah ?? 1);
      if (berubah) simpanDraf();
    });
  }

  // Kirim -----------------------------------------------------------------

  form.addEventListener('submit', async (kejadian) => {
    kejadian.preventDefault();
    if (tombolKirim.disabled) return;
    if (mengunggah) return kabarUmum('Tunggu sampai foto selesai diunggah.');
    kabarUmum('');
    const isi = bacaIsi();
    const hasil = periksaIsi(isi);
    const galat: Record<string, string> = hasil.sah ? {} : { ...hasil.galat };
    const setuju = form.querySelector<HTMLInputElement>('[name=setuju]');
    if (setuju && !setuju.checked) galat.setuju = 'Centang persetujuan ini dulu.';

    if (berlangkah) {
      const salah = Object.keys(galat).filter((kunci) => URUTAN_LANGKAH(kunci) <= langkah);
      if (salah.length) {
        const ke = Math.min(...salah.map(URUTAN_LANGKAH));
        if (ke !== langkah) bukaLangkah(ke);
        return tampilkan(Object.fromEntries(salah.map((kunci) => [kunci, galat[kunci]])));
      }
      tampilkan({});
      if (langkah < 3) {
        history.pushState({ langkah: langkah + 1 }, '');
        bukaLangkah(langkah + 1);
        if (langkah === 2 && !daftarProduk.children.length) tambahProduk();
        simpanDraf();
        return;
      }
    } else {
      tampilkan(galat);
      if (Object.keys(galat).length) return;
    }

    const semula = tombolKirim.textContent;
    tombolKirim.disabled = true;
    tombolKirim.textContent = 'Mengirim...';
    const lain = new FormData(form);
    const jawaban = await kirimApi<{ id?: string }>(api!, metode!, {
      isi: hasil.sah ? hasil.isi : isi,
      setuju: setuju?.checked,
      versi: versi ? Number(versi) : undefined,
      catatanAdmin: lain.get('catatanAdmin'),
    });
    tombolKirim.disabled = false;
    tombolKirim.textContent = semula;
    if (!jawaban.ok) {
      kabarUmum(jawaban.galat.pesan);
      const kolom = jawaban.galat.kolom;
      if (kolom) {
        if (berlangkah) bukaLangkah(Math.min(...Object.keys(kolom).map(URUTAN_LANGKAH)));
        tampilkan(kolom);
        kabarUmum(jawaban.galat.pesan);
      }
      return;
    }
    hapusDraf();
    if (lalu) {
      location.href = lalu.replace('{id}', jawaban.data.id ?? '');
      return;
    }
    document.dispatchEvent(new CustomEvent('terkirim', { detail: hasil.sah ? hasil.isi.nama : '' }));
  });

  form.addEventListener('input', simpanDraf);
  form.addEventListener('change', (kejadian) => {
    if ((kejadian.target as HTMLInputElement).name === 'caraJam') samakanJam();
  });
  function samakanJam() {
    const cara = new FormData(form).get('caraJam');
    for (const bagian of form.querySelectorAll<HTMLElement>('[data-jam]')) {
      bagian.hidden = bagian.dataset.jam !== cara;
    }
    cari('[data-ket-jam]').hidden = cara === 'kosong';
  }
  // Untuk admin dan ubah data, yang tidak punya draf, pengguna diingatkan sebelum pergi.
  addEventListener('beforeunload', (kejadian) => {
    if (berubah && !draf) kejadian.preventDefault();
  });

  // Mulai ----------------------------------------------------------------

  const tersimpan = bacaDraf();
  const awal = JSON.parse(cari('[data-awal]').textContent) as Pick<Draf, 'foto' | 'produk'>;
  if (tersimpan) {
    pasangDraf(tersimpan);
    cari('[data-dipulihkan]').hidden = false;
    cari('[data-kosongkan]').addEventListener('click', () => {
      hapusDraf();
      location.reload();
    });
  }
  foto = (tersimpan ?? awal).foto;
  (tersimpan ?? awal).produk.forEach((produk) => tambahProduk(produk));
  if (!berlangkah && !daftarProduk.children.length) tambahProduk();
  tampilkanFoto();
  samakanJam();
  if (berlangkah) {
    const mulai = tersimpan?.langkah ?? 1;
    history.replaceState({ langkah: 1 }, '');
    for (let ke = 2; ke <= mulai; ke++) history.pushState({ langkah: ke }, '');
    bukaLangkah(mulai);
  }
  form.dataset.siap = '1';
}
