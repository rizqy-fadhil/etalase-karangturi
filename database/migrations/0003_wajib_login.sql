-- Pemilik wajib masuk, jadi setiap kiriman punya akun pengirim dan tautan khusus tidak dipakai lagi.
-- Kosong pada kiriman lama, atau setelah pengirim menghapus akunnya.
ALTER TABLE pengajuan ADD COLUMN email TEXT;
CREATE INDEX pengajuan_email ON pengajuan (email);

DROP TABLE tautan_ubah;
