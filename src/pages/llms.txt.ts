import type { APIRoute } from 'astro';
import { site } from '../config/site';
import { isProduction } from '../lib/url';

// Resumo para assistentes de IA. Na previa nao ha nada para indexar.
export const GET: APIRoute = () => {
  const d = site.domain;
  const body = isProduction
    ? `# ${site.name}

> Consultoria imobiliária em Belo Horizonte (Centro-Sul) e Nova Lima: ${site.supportingLine.charAt(0).toLowerCase()}${site.supportingLine.slice(1)} Responsável: ${site.responsible.name}, ${site.responsible.role.toLowerCase()}, ${site.responsible.creci}.

## Páginas principais

- [Início e imóveis à venda](${d}/): busca e lista de todos os imóveis
- [Avaliação do imóvel](${d}/avaliacao)
- [Construtoras parceiras](${d}/construtoras)
- [Sobre a DP Imóveis](${d}/sobre)

## Contato

- WhatsApp: https://wa.me/${site.whatsapp.number}
`
    : '# Prévia do site DP Imóveis\n\nPágina de prévia para aprovação. Não indexar.\n';
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
