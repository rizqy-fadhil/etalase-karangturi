import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { semuaUsaha } from '../../../../lib/data/usaha';
import { eksporCsv } from '../../../../lib/usaha/spreadsheet';

export const GET: APIRoute = async () =>
  new Response(eksporCsv(await semuaUsaha(env.DB)), {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="etalase-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
