import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { periksaFoto } from '../../../lib/foto';

// Percobaan ENV-01: simpan dan baca satu foto di D1. Dihapus setelah DATA-02 selesai.
const tidakAda = () => new Response('Tidak ditemukan', { status: 404 });

export const POST: APIRoute = async ({ request }) => {
  if (env.PERCOBAAN !== 'nyala') return tidakAda();

  const isi = await request.arrayBuffer();
  const hasil = periksaFoto(new Uint8Array(isi));
  if (!hasil.sah) return Response.json({ galat: hasil.alasan }, { status: 400 });

  await env.DB.batch([
    env.DB.prepare(
      'CREATE TABLE IF NOT EXISTS percobaan_foto (id INTEGER PRIMARY KEY, jenis TEXT NOT NULL, isi BLOB NOT NULL)',
    ),
    env.DB.prepare('INSERT OR REPLACE INTO percobaan_foto (id, jenis, isi) VALUES (1, ?, ?)').bind(
      hasil.jenis,
      isi,
    ),
  ]);
  return Response.json({ ukuran: isi.byteLength, jenis: hasil.jenis }, { status: 201 });
};

export const GET: APIRoute = async () => {
  if (env.PERCOBAAN !== 'nyala') return tidakAda();

  const baris = await env.DB.prepare('SELECT jenis, isi FROM percobaan_foto WHERE id = 1')
    .first<{ jenis: string; isi: number[] }>()
    .catch(() => null);
  if (!baris) return tidakAda();
  return new Response(new Uint8Array(baris.isi), { headers: { 'content-type': baris.jenis } });
};
