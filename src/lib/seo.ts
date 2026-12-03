import type { SiteConfig } from '../config/site';

/**
 * Entidade principal: DP Imoveis (RealEstateAgent), com Daniel Peluso como pessoa responsavel.
 * Sem legalName, CNPJ ou endereco de rua (nada confirmado). Ver defaults-perf-seo-astro.md, secao 6.
 */
export function organizationJsonLd(site: SiteConfig, origin: string) {
  const base = site.domain || origin;
  const sameAs = Object.values(site.social).filter(Boolean);
  return {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    '@id': `${base}/#organization`,
    name: site.name,
    description: site.supportingLine,
    url: base,
    logo: `${base}/logo/dp-imoveis-monograma-512.png`,
    image: `${base}/og-default.png`,
    slogan: site.tagline,
    telephone: site.contact.phoneIntl,
    ...(site.contact.email ? { email: site.contact.email } : {}),
    areaServed: site.areaServed.map((name) => ({ '@type': 'City', name })),
    employee: {
      '@type': 'Person',
      name: site.responsible.name,
      jobTitle: site.responsible.role,
      identifier: site.responsible.creci,
    },
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function websiteJsonLd(site: SiteConfig, origin: string) {
  const base = site.domain || origin;
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${base}/#website`,
    name: site.name,
    url: base,
    inLanguage: site.locale,
    publisher: { '@id': `${base}/#organization` },
  };
}

export function faqJsonLd(items: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}

export function breadcrumbJsonLd(site: SiteConfig, items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${site.domain}${item.path}`,
    })),
  };
}

/** Pagina de servico (ex.: avaliacao). Sem preco: so descreve o que a DP Imoveis faz. */
export function serviceJsonLd(
  site: SiteConfig,
  service: { name: string; description: string; path: string },
) {
  const base = site.domain;
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${base}${service.path}#servico`,
    name: service.name,
    description: service.description,
    url: `${base}${service.path}`,
    serviceType: service.name,
    provider: { '@id': `${base}/#organization` },
    areaServed: site.areaServed.map((name) => ({ '@type': 'City', name })),
  };
}

/** Ficha do imovel: Product + Offer (so com valor real) e referencia a DP Imoveis como vendedora. */
export function productJsonLd(
  site: SiteConfig,
  listing: {
    id: string;
    slug: string;
    title: string;
    type: string;
    description: string;
    priceValue: number;
    images: string[];
  },
) {
  const url = `${site.domain}/imovel/${listing.slug}`;
  const images = listing.images.map((src) => (src.startsWith('http') ? src : `${site.domain}${src}`));
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${url}#imovel`,
    name: listing.title,
    sku: listing.id,
    category: listing.type,
    url,
    ...(listing.description ? { description: listing.description.slice(0, 500) } : {}),
    ...(images.length ? { image: images } : {}),
    ...(listing.priceValue > 0
      ? {
          offers: {
            '@type': 'Offer',
            url,
            priceCurrency: 'BRL',
            price: listing.priceValue,
            availability: 'https://schema.org/InStock',
            seller: { '@id': `${site.domain}/#organization` },
          },
        }
      : {}),
  };
}

/** Lista de imoveis da home (ItemList so com url, posicao e nome). */
export function itemListJsonLd(site: SiteConfig, listings: { slug: string; title: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: listings.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: `${site.domain}/imovel/${item.slug}`,
      name: item.title,
    })),
  };
}
