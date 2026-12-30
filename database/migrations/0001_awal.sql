CREATE TABLE pengguna (
  id TEXT PRIMARY KEY,
  google_id TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  nama TEXT NOT NULL,
  dibuat_pada TEXT NOT NULL
);

CREATE TABLE admin (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  nama TEXT NOT NULL,
  aktif INTEGER NOT NULL DEFAULT 1 CHECK (aktif IN (0, 1)),
  dibuat_pada TEXT NOT NULL
);

CREATE TABLE sesi (
  hash TEXT PRIMARY KEY,
  pengguna_id TEXT NOT NULL REFERENCES pengguna (id) ON DELETE CASCADE,
  berakhir_pada TEXT NOT NULL
);
CREATE INDEX sesi_pengguna ON sesi (pengguna_id);

CREATE TABLE foto (
  id TEXT PRIMARY KEY,
  jenis TEXT NOT NULL CHECK (jenis IN ('image/jpeg', 'image/webp')),
  untuk TEXT NOT NULL CHECK (untuk IN ('usaha', 'produk')),
  -- Base64, bukan BLOB: D1 mengirim BLOB sebagai deret angka yang mahal dibaca CPU.
  besar TEXT NOT NULL,
  kecil TEXT NOT NULL,
  dibuat_pada TEXT NOT NULL
);
CREATE INDEX foto_waktu ON foto (dibuat_pada);

CREATE TABLE usaha (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  nama TEXT NOT NULL,
  kategori TEXT NOT NULL,
  alamat TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  deskripsi TEXT,
  jam_buka TEXT,
  metode_bayar TEXT NOT NULL DEFAULT '[]',
  titik_maps TEXT,
  instagram TEXT,
  tiktok TEXT,
  nama_pemilik TEXT NOT NULL,
  persetujuan_pada TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('tayang', 'disembunyikan')),
  catatan_admin TEXT,
  -- Naik setiap kali diubah, supaya dua admin tidak saling menimpa.
  versi INTEGER NOT NULL DEFAULT 1,
  dibuat_pada TEXT NOT NULL,
  diubah_pada TEXT NOT NULL
);
CREATE INDEX usaha_status ON usaha (status, nama);

CREATE TABLE usaha_foto (
  usaha_id TEXT NOT NULL REFERENCES usaha (id),
  foto_id TEXT NOT NULL REFERENCES foto (id),
  urutan INTEGER NOT NULL CHECK (urutan BETWEEN 0 AND 2),
  PRIMARY KEY (usaha_id, urutan)
);
CREATE INDEX usaha_foto_foto ON usaha_foto (foto_id);

CREATE TABLE produk (
  usaha_id TEXT NOT NULL REFERENCES usaha (id),
  urutan INTEGER NOT NULL,
  nama TEXT NOT NULL,
  harga INTEGER CHECK (harga >= 0),
  satuan TEXT,
  foto_id TEXT REFERENCES foto (id),
  PRIMARY KEY (usaha_id, urutan)
);
CREATE INDEX produk_foto ON produk (foto_id);

CREATE TABLE pengajuan (
  id TEXT PRIMARY KEY,
  jenis TEXT NOT NULL CHECK (jenis IN ('pendaftaran', 'perubahan')),
  usaha_id TEXT REFERENCES usaha (id),
  -- Isian lengkap (JSON). `dasar` adalah data usaha saat perubahan dibuat.
  isi TEXT NOT NULL,
  dasar TEXT,
  status TEXT NOT NULL CHECK (status IN ('menunggu', 'perlu_perbaikan', 'disetujui', 'ditolak')),
  catatan TEXT,
  -- Naik setiap kali mitra mengirim ulang, supaya admin tidak memutuskan isian lama.
  putaran INTEGER NOT NULL DEFAULT 1,
  dikirim_pada TEXT NOT NULL,
  diputuskan_pada TEXT,
  diputuskan_oleh TEXT REFERENCES admin (id)
);
CREATE INDEX pengajuan_status ON pengajuan (status, dikirim_pada);
CREATE UNIQUE INDEX pengajuan_terbuka ON pengajuan (usaha_id)
  WHERE usaha_id IS NOT NULL AND status IN ('menunggu', 'perlu_perbaikan');

CREATE TABLE pengajuan_foto (
  pengajuan_id TEXT NOT NULL REFERENCES pengajuan (id),
  foto_id TEXT NOT NULL REFERENCES foto (id),
  PRIMARY KEY (pengajuan_id, foto_id)
);
CREATE INDEX pengajuan_foto_foto ON pengajuan_foto (foto_id);

CREATE TABLE tautan_ubah (
  hash TEXT PRIMARY KEY,
  usaha_id TEXT REFERENCES usaha (id),
  pengajuan_id TEXT REFERENCES pengajuan (id),
  dibuat_pada TEXT NOT NULL,
  dicabut_pada TEXT,
  CHECK ((usaha_id IS NULL) <> (pengajuan_id IS NULL))
);
CREATE INDEX tautan_usaha ON tautan_ubah (usaha_id);
CREATE INDEX tautan_pengajuan ON tautan_ubah (pengajuan_id);

CREATE TABLE riwayat (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  pelaku TEXT NOT NULL,
  tindakan TEXT NOT NULL,
  usaha_id TEXT REFERENCES usaha (id),
  judul TEXT NOT NULL,
  sebelum TEXT,
  sesudah TEXT,
  waktu TEXT NOT NULL
);

CREATE TRIGGER riwayat_tidak_diubah BEFORE UPDATE ON riwayat
BEGIN SELECT RAISE(ABORT, 'riwayat tidak boleh diubah'); END;

CREATE TABLE batas_kiriman (
  kunci TEXT PRIMARY KEY,
  jumlah INTEGER NOT NULL,
  berakhir_pada TEXT NOT NULL
);

-- Diisi 1 bila syarat transaksi terpenuhi. Nilai lain membatalkan seluruh batch.
CREATE TABLE penjaga (syarat INTEGER NOT NULL CONSTRAINT penjaga CHECK (syarat = 1));
