/**
 * Caminhos internos com o `base` do Astro (BASE_URL).
 * Em producao (Cloudflare, dominio proprio) o base e "/". Na previa em GitHub Pages
 * o site vive em /<repo>/ (PUBLIC_BASE_PATH), entao todo link e asset interno passa por aqui.
 */
export function withBase(path: string): string {
  if (!path || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(path)) return path;
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}

/** Remove o base do pathname (para comparar com as rotas do site). */
export function stripBase(pathname: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const stripped = base && pathname.startsWith(base) ? pathname.slice(base.length) : pathname;
  return stripped.replace(/\/$/, '') || '/';
}

/**
 * Trava de previa: so PUBLIC_ENV=production publica indexavel, com metricas e sem aviso.
 * Qualquer outro valor (ou ausencia) = noindex + aviso de previa + sem GA4. Falha para o lado seguro.
 */
export const isProduction = import.meta.env.PUBLIC_ENV === 'production';
