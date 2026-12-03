import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

/**
 * Feed XML do CRM (contrato XML-FEED-v1, o mesmo do site da Tete Santos).
 * `.cache/listings.xml` (fora de public) e gerado no prebuild (fetch-listings.mjs); nunca editar a mao.
 */
export interface Listing {
  id: string;
  /** Codigo do imovel em minusculas: vira a URL /imovel/[slug]. */
  slug: string;
  title: string;
  street: string;
  neighborhood: string;
  city: string;
  state: string;
  price: string;
  priceValue: number;
  condominioFee: string;
  iptuFee: string;
  bedrooms: number;
  suites: number;
  area: number;
  parking: number;
  type: string;
  image: string;
  images: string[];
  featured: boolean;
  description: string;
  features: string[];
  amenities: string[];
}

function readXml(): string {
  const path = resolve(process.cwd(), '.cache/listings.xml');
  const xml = readFileSync(path, 'utf8');
  // Trava final: o site de producao nunca sai com o feed de exemplo.
  if (import.meta.env.PUBLIC_ENV === 'production' && import.meta.env.PUBLIC_ALLOW_MOCK_AUDIT !== '1' && /source="mock-(?:dev|local)"/.test(xml)) {
    throw new Error('PUBLIC_ENV=production com feed de exemplo (mock). Defina LISTINGS_FEED_URL com o feed real.');
  }
  return xml;
}

const ENTITIES: Record<string, string> = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'" };

function decode(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&(amp|lt|gt|quot|apos);/g, (m) => ENTITIES[m] ?? m);
}

function getTag(block: string, tag: string): string {
  // [\s\S]*? porque descricao e caracteristicas podem ter quebras de linha
  const raw = block.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`))?.[1]?.trim() ?? '';
  return decode(raw);
}

function splitList(raw: string): string[] {
  return raw ? raw.split('|').map((item) => item.trim()).filter(Boolean) : [];
}

/** Chave da foto: ignora a variante (-card, -card-sm, -detail) gerada pelo prebuild. */
function photoKey(src: string): string {
  return src.replace(/-(?:card-sm|card|detail)\.(?:webp|avif)$/i, '');
}

/**
 * Junta a capa (<image>) e a galeria (<images>) sem repetir foto. Depois da otimizacao a capa vira
 * "-card.webp" e a galeria "-detail.webp" da mesma foto: conta como uma so, e a ficha usa a versao grande.
 */
function dedupePhotos(sources: string[]): string[] {
  const ordered: string[] = [];
  const index = new Map<string, number>();
  for (const src of sources) {
    if (!src) continue;
    const key = photoKey(src);
    const at = index.get(key);
    if (at === undefined) {
      index.set(key, ordered.length);
      ordered.push(src);
    } else if (/-detail\./i.test(src)) {
      ordered[at] = src;
    }
  }
  return ordered;
}

function parseListings(xml: string): Listing[] {
  return [...xml.matchAll(/<listing>([\s\S]*?)<\/listing>/g)].map((match) => {
    const block = match[1];
    const id = getTag(block, 'id');
    const image = getTag(block, 'image');
    const gallery = splitList(getTag(block, 'images'));
    const images = dedupePhotos([image, ...gallery]);

    return {
      id,
      slug: id.toLowerCase(),
      title: getTag(block, 'title'),
      street: getTag(block, 'street'),
      neighborhood: getTag(block, 'neighborhood'),
      city: getTag(block, 'city'),
      state: getTag(block, 'state') || 'MG',
      price: getTag(block, 'price'),
      priceValue: Number(getTag(block, 'price_value')) || 0,
      condominioFee: getTag(block, 'condominio_fee'),
      iptuFee: getTag(block, 'iptu_fee'),
      bedrooms: Number(getTag(block, 'bedrooms')) || 0,
      suites: Number(getTag(block, 'suites')) || 0,
      area: Number(getTag(block, 'area')) || 0,
      parking: Number(getTag(block, 'parking')) || 0,
      type: getTag(block, 'type'),
      image: image || images[0] || '',
      images,
      featured: getTag(block, 'featured') === 'true',
      description: getTag(block, 'description'),
      features: splitList(getTag(block, 'features')),
      amenities: splitList(getTag(block, 'amenities')),
    };
  }).filter((item) => item.id);
}

let cache: Listing[] | undefined;

/** Todos os imoveis, na ordem em que o CRM entrega. */
export function getListings(): Listing[] {
  cache ??= parseListings(readXml());
  return cache;
}

export function getListingBySlug(slug: string): Listing | undefined {
  return getListings().find((item) => item.slug === slug.toLowerCase());
}

export function formatPrice(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value);
}

/** Valor para exibir: usa o numero do feed; sem valor, convida a consultar. */
export function displayPrice(listing: Listing): string {
  if (listing.priceValue > 0) return formatPrice(listing.priceValue);
  return 'Consulte o valor';
}

/**
 * Localizacao publica: bairro e cidade. A rua do feed NAO e exibida (decisao de privacidade
 * do V1; mudar so com ok do Cristiano e do Daniel).
 */
export function formatLocation(listing: Listing): string {
  return [listing.neighborhood, listing.city].filter(Boolean).join(', ');
}

/** "3 quartos", "1 vaga": concorda o plural e omite o que e zero. */
export function plural(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}

function publicAssetExists(webPath: string): boolean {
  if (!webPath.startsWith('/')) return false;
  try {
    return existsSync(join(process.cwd(), 'public', webPath.slice(1)));
  } catch {
    return false;
  }
}

/** Variantes do card geradas pelo prebuild (optimize-listing-images.mjs). */
export function cardSources(src: string) {
  const optimized = src.includes('-card.webp');
  if (!optimized) return null;
  return {
    webp: src,
    webpSm: src.replace('-card.webp', '-card-sm.webp'),
    avif: src.replace('-card.webp', '-card.avif'),
    avifSm: src.replace('-card.webp', '-card-sm.avif'),
  };
}

/** AVIF do detalhe so se o arquivo existir (o build de CI gera WebP por padrao). */
export function detailAvif(src: string): string {
  if (!src.includes('-detail.webp')) return '';
  const avif = src.replace('-detail.webp', '-detail.avif');
  return publicAssetExists(avif) ? avif : '';
}

/** Fotos da ficha: -detail (1400w) e as miniaturas derivadas do mesmo hash (-card, -card-sm). */
export function galleryImage(src: string) {
  if (!src.includes('-detail.webp')) return { detail: src, detailAvif: '', thumb: src, thumbSm: src, thumbAvif: '', thumbAvifSm: '' };
  return {
    detail: src,
    detailAvif: detailAvif(src),
    thumb: src.replace('-detail.webp', '-card.webp'),
    thumbSm: src.replace('-detail.webp', '-card-sm.webp'),
    thumbAvif: src.replace('-detail.webp', '-card.avif'),
    thumbAvifSm: src.replace('-detail.webp', '-card-sm.avif'),
  };
}

/** Imagem de compartilhamento (1200x630 JPEG) da foto de capa; so existe para fotos otimizadas do feed real. */
export function ogImageFor(src: string | undefined): string | undefined {
  if (!src || !src.includes('-detail.webp')) return undefined;
  const og = src.replace('-detail.webp', '-og.jpg');
  return publicAssetExists(og) ? og : undefined;
}
