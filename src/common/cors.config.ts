// src/common/cors.config.ts
//
// Origens aceitas pelo CORS. O app Ionic/Capacitor roda em origens como
// http://localhost, https://localhost e capacitor://localhost, e o navegador
// de desenvolvimento (ionic serve) usa http://localhost:8100.

export const ORIGENS_PADRAO_DESENVOLVIMENTO = [
  'http://localhost',
  'https://localhost',
  'capacitor://localhost',
  'ionic://localhost',
  'http://localhost:8100',
  'http://localhost:4200',
];

/**
 * Lê a variável CORS_ORIGINS (origens separadas por vírgula).
 * Sem valor, usa as origens padrão de desenvolvimento do Ionic.
 */
export function obterOrigensPermitidas(valor?: string): string[] {
  const origens = (valor ?? '')
    .split(',')
    .map((origem) => origem.trim())
    .filter((origem) => origem.length > 0);

  return origens.length > 0 ? origens : ORIGENS_PADRAO_DESENVOLVIMENTO;
}
