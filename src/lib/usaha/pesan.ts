import { tautanWhatsapp } from '../format';

const TUTUP = 'Terima kasih.\nPengurus Etalase Karangturi';

/** Pesan WhatsApp siap kirim untuk pemilik usaha. */
export const PESAN = {
  tayang: (nama: string, halaman: string, akun: string) =>
    `Halo, ${nama} sudah tampil di Etalase Karangturi.\n\nHalaman usaha:\n${halaman}\n\nUntuk mengubah harga, foto, atau jam buka, masuk dengan akun yang dipakai mendaftar, lalu pilih usaha Anda:\n${akun}\n\n${TUTUP}`,
  berubah: (nama: string, halaman: string) =>
    `Halo, perubahan data ${nama} sudah tampil di Etalase Karangturi.\n\n${halaman}\n\n${TUTUP}`,
  perbaikan: (nama: string, catatan: string, akun: string) =>
    `Halo, data ${nama} di Etalase Karangturi perlu diperbaiki sedikit.\n\nCatatan: ${catatan}\n\nMasuk dengan akun yang dipakai mengirim data, lalu pilih usaha Anda:\n${akun}\n\n${TUTUP}`,
  tolak: (nama: string, alasan: string) =>
    `Halo, pengajuan ${nama} di Etalase Karangturi belum bisa ditampilkan.\n\nAlasan: ${alasan}\n\nKalau ada yang ingin ditanyakan, balas pesan ini.\n\n${TUTUP}`,
  terhubung: (nama: string, email: string, akun: string) =>
    `Halo, ${nama} di Etalase Karangturi sudah terhubung ke akun Google ${email}.\n\nUntuk mengubah harga, foto, atau jam buka, masuk dengan akun itu, lalu pilih usaha Anda:\n${akun}\n\n${TUTUP}`,
  /** Tanda {sandi} diganti kata sandinya di browser pengurus, karena server tidak pernah menerimanya. */
  sandi: (nama: string, nomor: string, masuk: string) =>
    `Halo, ini akun untuk mengubah data ${nama} di Etalase Karangturi.\n\nNomor: ${nomor}\nKata sandi sementara: {sandi}\n\nMasuk di sini, lalu buat kata sandi Anda sendiri:\n${masuk}\n\nKata sandi ini berlaku 7 hari. Jangan diteruskan ke orang lain.\n\n${TUTUP}`,
};

export const siapKirim = (whatsapp: string, pesan: string) => ({
  pesan,
  tautan: tautanWhatsapp(whatsapp, pesan),
});
export type SiapKirim = ReturnType<typeof siapKirim>;
