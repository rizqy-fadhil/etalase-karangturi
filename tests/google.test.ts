import { describe, expect, it } from 'vitest';
import { bacaIdToken, mulaiGoogle, tujuanAman } from '../src/lib/google';

const ID = 'klien-contoh';
const token = (klaim: object) =>
  `x.${Buffer.from(
    JSON.stringify({
      aud: ID,
      iss: 'https://accounts.google.com',
      exp: 2_000_000_000,
      email_verified: true,
      sub: '1',
      email: 'a@contoh.id',
      name: 'Bu Ā',
      ...klaim,
    }),
  ).toString('base64url')}.x`;

describe('login Google', () => {
  it('hanya menerima token untuk aplikasi ini dengan email terverifikasi', () => {
    expect(bacaIdToken(token({}), ID)).toEqual({ googleId: '1', email: 'a@contoh.id', nama: 'Bu Ā' });
    for (const salah of [{ aud: 'lain' }, { iss: 'https://jahat.id' }, { exp: 1 }, { email_verified: false }]) {
      expect(bacaIdToken(token(salah), ID)).toBeNull();
    }
    expect(bacaIdToken('rusak', ID)).toBeNull();
  });

  it('memakai state dan PKCE yang berbeda setiap kali', async () => {
    const [a, b] = await Promise.all([mulaiGoogle(ID, 'https://x.id'), mulaiGoogle(ID, 'https://x.id')]);
    expect(a.state).not.toBe(b.state);
    const url = new URL(a.url);
    expect(url.searchParams.get('code_challenge')).toMatch(/^[\w-]{43}$/);
    expect(a.url).not.toContain(a.pemeriksa);
  });

  it('tidak pernah mengarahkan ke situs lain', () => {
    const asal = 'https://etalase.id';
    expect(tujuanAman('/admin/umkm?q=a', asal)).toBe('/admin/umkm?q=a');
    for (const jahat of ['//jahat.id', '/\\jahat.id', 'https://jahat.id', '/api/keluar', null, 'javascript:1']) {
      expect(tujuanAman(jahat, asal)).toBe('/akun');
    }
  });
});
