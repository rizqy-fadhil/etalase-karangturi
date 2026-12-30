import { tautanWhatsapp } from '../format';

const TUTUP = 'Terima kasih.\nPengurus Etalase Karangturi';
const jangan = 'Tautan itu khusus untuk usaha Anda. Jangan dibagikan ke orang lain.';

/** Pesan WhatsApp siap kirim untuk pemilik usaha. */
export const PESAN = {
  tayang: (nama: string, halaman: string, ubah: string) =>
    `Halo, ${nama} sudah tampil di Etalase Karangturi.\n\nHalaman usaha:\n${halaman}\n\nUntuk mengubah harga, foto, atau jam buka, buka tautan ini:\n${ubah}\n\n${jangan}\n\n${TUTUP}`,
  berubah: (nama: string, halaman: string) =>
    `Halo, perubahan data ${nama} sudah tampil di Etalase Karangturi.\n\n${halaman}\n\n${TUTUP}`,
  perbaikan: (nama: string, catatan: string, ubah: string | null) =>
    `Halo, data ${nama} di Etalase Karangturi perlu diperbaiki sedikit.\n\nCatatan: ${catatan}\n\n${
      ubah
        ? `Perbaiki lewat tautan ini:\n${ubah}\n\n${jangan}`
        : 'Buka lagi tautan khusus usaha Anda untuk memperbaikinya. Kalau tautannya hilang, balas pesan ini.'
    }\n\n${TUTUP}`,
  tolak: (nama: string, alasan: string) =>
    `Halo, pengajuan ${nama} di Etalase Karangturi belum bisa ditampilkan.\n\nAlasan: ${alasan}\n\nKalau ada yang ingin ditanyakan, balas pesan ini.\n\n${TUTUP}`,
  tautan: (nama: string, ubah: string) =>
    `Halo, ini tautan khusus untuk mengubah data ${nama} di Etalase Karangturi:\n${ubah}\n\nTautan sebelumnya sudah tidak berlaku. ${jangan}\n\n${TUTUP}`,
};

export const siapKirim = (whatsapp: string, pesan: string) => ({
  pesan,
  tautan: tautanWhatsapp(whatsapp, pesan),
});
export type SiapKirim = ReturnType<typeof siapKirim>;
