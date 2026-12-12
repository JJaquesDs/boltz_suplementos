/**
 * Esse arquivo existe porque a validade do token e a validade do banco precisam ser a mesma,
 * Se elas estiverem em um só lugar não haverá divergências
**/

export const SESSION_MAX_TEMP_MS = 30 * 24 * 60 * 60 * 1000; // 30 dias
export const REUSO_MAX_MS = 10_000; // 10 s tempo muito mínimo de reuso

export const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 dias


