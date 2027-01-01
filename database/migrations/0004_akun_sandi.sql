-- Akun tidak harus dari Google. `identitas` berisi email Google, nomor WhatsApp (628...), atau
-- nama pengguna pengurus. Ketiganya tidak mungkin tertukar karena bentuknya berbeda.
ALTER TABLE pengguna RENAME COLUMN email TO identitas;
ALTER TABLE admin RENAME COLUMN email TO identitas;
ALTER TABLE usaha_akun RENAME COLUMN email TO identitas;
ALTER TABLE pengajuan RENAME COLUMN email TO identitas;

-- `kunci` berisi 'google:<ID akun Google>' atau 'sandi:<identitas>'.
ALTER TABLE pengguna RENAME COLUMN google_id TO kunci;
UPDATE pengguna SET kunci = 'google:' || kunci;

-- Terpisah dari pengguna supaya tidak ikut terbaca atau masuk berkas cadangan.
CREATE TABLE sandi (
  pengguna_id TEXT PRIMARY KEY REFERENCES pengguna (id) ON DELETE CASCADE,
  hash TEXT NOT NULL,
  -- Terisi bila kata sandi dibuatkan pengurus. Pemilik akun wajib menggantinya sebelum waktu ini.
  sementara_sampai TEXT,
  diubah_pada TEXT NOT NULL
);
