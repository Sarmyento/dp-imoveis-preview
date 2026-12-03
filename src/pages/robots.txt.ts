import type { APIRoute } from 'astro';
import { isProduction } from '../lib/url';

// Producao: tudo liberado e sitemap. Previa: tudo bloqueado (alem do noindex em cada pagina).
export const GET: APIRoute = ({ site }) => {
  const origin = (site ?? new URL('https://dpimoveismg.com.br')).origin;
  const body = isProduction
    ? `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap-index.xml\n`
    : 'User-agent: *\nDisallow: /\n';
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
