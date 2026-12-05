import type { CookieOptions } from 'express';
import { REFRESH_TOKEN_TTL_MS } from '../../../application/auth/constants.js';

/** Lê o NODE_ENV na hora do uso. Se fosse uma constante
 o valor seria lido quando o arquivo é importado, que pode ser antes de o .env carregar
*/


export const REFRESH_COOKIE = 'refresh-cookies';


export function getRefreshCookieOption(): CookieOptions {

  return {
    httpOnly: true,
    path: 'auth',
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: REFRESH_TOKEN_TTL_MS
  }

}