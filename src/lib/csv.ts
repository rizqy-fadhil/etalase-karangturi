/** Membaca CSV dari Google Sheets atau Excel. Pemisahnya bisa koma atau titik koma. */
export function bacaCsv(teks: string): string[][] {
  const isi = teks.replace(/^\uFEFF/, '');
  const kepala = isi.slice(0, isi.search(/[\r\n]|$/));
  const pemisah = kepala.split(';').length > kepala.split(',').length ? ';' : ',';
  const hasil: string[][] = [];
  let baris: string[] = [];
  let sel = '';
  let kutip = false;
  const tutupSel = () => {
    baris.push(sel);
    sel = '';
  };
  const tutupBaris = () => {
    tutupSel();
    hasil.push(baris);
    baris = [];
  };
  for (let i = 0; i < isi.length; i++) {
    const huruf = isi[i];
    if (kutip) {
      if (huruf !== '"') sel += huruf;
      else if (isi[i + 1] === '"') {
        sel += '"';
        i++;
      } else kutip = false;
    } else if (huruf === '"' && !sel) kutip = true;
    else if (huruf === pemisah) tutupSel();
    else if (huruf === '\n') tutupBaris();
    else if (huruf !== '\r') sel += huruf;
  }
  if (sel || baris.length) tutupBaris();
  return hasil;
}

const RUMUS = /^[=+\-@\t\r]/;

/** Sel yang diawali tanda rumus diberi tanda petik supaya tidak dijalankan spreadsheet. */
export const amankanSel = (nilai: string) => (RUMUS.test(nilai) ? `'${nilai}` : nilai);
export const lepasPengaman = (nilai: string) =>
  nilai.startsWith("'") && RUMUS.test(nilai.slice(1)) ? nilai.slice(1) : nilai;

/** Diawali BOM supaya Excel membaca huruf dengan benar. */
export const tulisCsv = (baris: string[][]) =>
  '\uFEFF' +
  baris
    .map((satu) =>
      satu
        .map(amankanSel)
        .map((sel) => (/[",;\r\n]/.test(sel) ? `"${sel.replaceAll('"', '""')}"` : sel))
        .join(','),
    )
    .join('\r\n') +
  '\r\n';
