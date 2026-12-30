import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { terimaKiriman } from '../../../lib/data/kiriman';
import { kirimPerubahan, kirimUlang } from '../../../lib/data/pengajuan';
import { bacaTautan } from '../../../lib/data/tautan';
import { aman, galat } from '../../../lib/http';

export const POST: APIRoute = (konteks) =>
  aman(async () => {
    const tautan = await bacaTautan(env.DB, konteks.params.token!);
    if (!tautan) return galat('TIDAK_DITEMUKAN', 'Tautan ini sudah tidak berlaku. Minta tautan baru ke pengurus.');
    const kiriman = await terimaKiriman(env.DB, konteks, false);
    if (kiriman instanceof Response) return kiriman;
    if (tautan.usahaId) await kirimPerubahan(env.DB, tautan.usahaId, kiriman.versi, kiriman.isi);
    else await kirimUlang(env.DB, tautan.pengajuanId!, kiriman.isi);
    return Response.json({}, { status: 201 });
  });
