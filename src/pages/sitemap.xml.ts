import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { KATEGORI } from '../lib/konstanta';

export const GET: APIRoute = async ({ url }) => {
  const { results } = await env.DB.prepare(
    `SELECT slug, kategori, substr(diubah_pada, 1, 10) AS tanggal FROM usaha
    WHERE status = 'tayang' ORDER BY slug`,
  ).all<{ slug: string; kategori: string; tanggal: string }>();
  const kategori = KATEGORI.filter((k) => results.some((u) => u.kategori === k));
  const baris = [
    ...['/', '/jelajahi', '/tentang', '/kredit', '/privasi', '/daftar'].map((jalur) => ({ jalur, tanggal: '' })),
    ...kategori.map((k) => ({ jalur: `/jelajahi?kategori=${k}`, tanggal: '' })),
    ...results.map((u) => ({ jalur: `/usaha/${u.slug}`, tanggal: u.tanggal })),
  ].map(
    ({ jalur, tanggal }) =>
      `<url><loc>${url.origin}${jalur}</loc>${tanggal && `<lastmod>${tanggal}</lastmod>`}</url>`,
  );
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${baris.join('\n')}\n</urlset>\n`,
    { headers: { 'content-type': 'application/xml; charset=utf-8' } },
  );
};
