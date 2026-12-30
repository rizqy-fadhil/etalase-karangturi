import type { ProfilUsaha } from '../data/publik';
import { alamatFoto } from '../foto';
import { rupiah } from '../format';
import { statusBuka } from '../waktu';

export function deskripsiUsaha(usaha: ProfilUsaha) {
  const harga = usaha.produk.flatMap((p) => p.harga ?? []);
  const kalimat = [
    usaha.deskripsi ?? `${usaha.kategori} di Karangturi, Gresik.`,
    harga.length ? `Mulai ${rupiah(Math.min(...harga))}.` : '',
    `${usaha.alamat}.`,
  ];
  const teks = kalimat.filter(Boolean).join(' ').replace(/\.\.+/g, '.');
  return teks.length > 160 ? `${teks.slice(0, 157).trimEnd()}...` : teks;
}

const HARI = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** Hanya memuat data yang benar-benar diisi. */
export function dataTerstruktur(usaha: ProfilUsaha, asal: string) {
  const jenis = usaha.kategori === 'Makanan' || usaha.kategori === 'Minuman' ? 'FoodEstablishment' : usaha.kategori === 'Toko' ? 'Store' : 'LocalBusiness';
  const sosial = [
    usaha.instagram && `https://www.instagram.com/${usaha.instagram}/`,
    usaha.tiktok && `https://www.tiktok.com/@${usaha.tiktok}`,
  ].filter(Boolean);
  const jam = statusBuka(usaha.jamBuka)
    ? usaha.jamBuka!.flatMap((rentang, hari) =>
        rentang
          ? {
              '@type': 'OpeningHoursSpecification',
              dayOfWeek: HARI[hari],
              opens: rentang[0],
              // Jam yang sama berarti 24 jam menurut aturan schema.org.
              closes: rentang[0] === rentang[1] ? '23:59' : rentang[1],
            }
          : [],
      )
    : [];
  return {
    '@context': 'https://schema.org',
    '@type': jenis,
    name: usaha.nama,
    url: `${asal}/usaha/${usaha.slug}`,
    telephone: `+${usaha.whatsapp}`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: usaha.alamat,
      addressLocality: 'Karangturi, Gresik',
      addressRegion: 'Jawa Timur',
      addressCountry: 'ID',
    },
    ...(usaha.deskripsi && { description: usaha.deskripsi }),
    ...(usaha.foto.length && { image: usaha.foto.map((id) => asal + alamatFoto(id, 'besar')) }),
    ...(jam.length && { openingHoursSpecification: jam }),
    ...(usaha.titikMaps && { hasMap: usaha.titikMaps }),
    ...(usaha.metodeBayar.length && { paymentAccepted: usaha.metodeBayar.join(', ') }),
    ...(sosial.length && { sameAs: sosial }),
  };
}
