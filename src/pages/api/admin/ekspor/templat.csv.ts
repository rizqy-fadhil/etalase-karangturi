import type { APIRoute } from 'astro';
import { templatCsv } from '../../../../lib/usaha/spreadsheet';

export const GET: APIRoute = () =>
  new Response(templatCsv(), {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': 'attachment; filename="templat-etalase.csv"',
    },
  });
