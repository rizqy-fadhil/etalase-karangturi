declare namespace App {
  interface Locals {
    pengguna: import('./lib/data/sesi').Pengguna | null;
    admin: import('./lib/data/sesi').Admin | null;
    /** Masuk dengan kata sandi sementara yang belum diganti. */
    wajibGanti: boolean;
  }
}
