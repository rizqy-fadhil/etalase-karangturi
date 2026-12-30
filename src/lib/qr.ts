import { encode } from 'uqr';

/** QR sebagai satu path SVG, tajam di ukuran cetak apa pun. Tepi 4 modul sesuai standar. */
export function buatQr(teks: string) {
  // Tingkat Q tetap terbaca bila seperempat stiker kotor atau tergores.
  const { data, size } = encode(teks, { ecc: 'Q', border: 4 });
  const jalur = data
    .map((baris, y) => {
      let hasil = '';
      for (let x = 0; x < size; x++) {
        if (!baris[x]) continue;
        const mulai = x;
        while (baris[x + 1]) x++;
        hasil += `M${mulai} ${y}h${x - mulai + 1}v1H${mulai}z`;
      }
      return hasil;
    })
    .join('');
  return { sisi: size, jalur };
}

export function svgQr(teks: string) {
  const { sisi, jalur } = buatQr(teks);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${sisi} ${sisi}" width="1024" height="1024" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${sisi}v${sisi}H0z"/><path d="${jalur}"/></svg>`;
}
