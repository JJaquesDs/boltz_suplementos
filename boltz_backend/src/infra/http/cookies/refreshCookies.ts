import type { CookieOptions } from 'express';
import type { Request } from "express";

/** Lê o NODE_ENV na hora do uso. Se fosse uma constante
 o valor seria lido quando o arquivo é importado, que pode ser antes de o .env carregar
*/


export const REFRESH_COOKIE = 'refresh-cookie';

function baseOptions(): CookieOptions {
  return {
    httpOnly: true,
    path: '/auth',
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict'
  };

}

export function getRefreshCookieOption(expiresAt: Date): CookieOptions {

  return {...baseOptions(), expires: expiresAt};

}

export function lerRefreshCookie(req: Request): string | undefined {
  const valor: unknown = req.cookies?.[REFRESH_COOKIE];
  return typeof valor === 'string' && valor.length > 0 ? valor : undefined;
}

// criando limpeza de cookies com a mesma base para não divergir da criação do cookie em momento algum
export function getRefreshCookieClearOption(): CookieOptions {
  return baseOptions();
}