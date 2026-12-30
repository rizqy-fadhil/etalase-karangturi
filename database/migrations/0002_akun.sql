CREATE TABLE tersimpan (
  pengguna_id TEXT NOT NULL REFERENCES pengguna (id) ON DELETE CASCADE,
  usaha_id TEXT NOT NULL REFERENCES usaha (id),
  dibuat_pada TEXT NOT NULL,
  PRIMARY KEY (pengguna_id, usaha_id)
);

-- Dihubungkan admin memakai email, karena pemilik bisa saja belum pernah masuk.
CREATE TABLE usaha_akun (
  usaha_id TEXT NOT NULL REFERENCES usaha (id),
  email TEXT NOT NULL,
  dibuat_pada TEXT NOT NULL,
  PRIMARY KEY (usaha_id, email)
);
CREATE INDEX usaha_akun_email ON usaha_akun (email);
