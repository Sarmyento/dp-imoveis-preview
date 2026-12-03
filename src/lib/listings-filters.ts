import type { Listing } from './listings';

/** Degraus de valor oferecidos nos filtros "de" e "ate" (so os que cabem no feed). */
const PRICE_STEPS = [
  100_000, 150_000, 200_000, 300_000, 400_000, 500_000, 600_000, 800_000, 1_000_000, 1_500_000, 2_000_000,
  3_000_000, 5_000_000, 10_000_000,
];

export function formatPriceStep(value: number): string {
  if (value >= 1_000_000) {
    const m = value / 1_000_000;
    return `R$ ${String(m).replace('.', ',')} ${m === 1 ? 'milhão' : 'milhões'}`;
  }
  return `R$ ${value / 1000} mil`;
}

function unique(values: string[]): string[] {
  return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
}

export interface FilterOptions {
  types: string[];
  cities: string[];
  neighborhoods: string[];
  priceFrom: { value: number; label: string }[];
  priceTo: { value: number; label: string }[];
  bedrooms: number[];
  parking: number[];
}

/** Opcoes dos filtros, calculadas no build so com o que existe no feed. */
export function getFilterOptions(listings: Listing[]): FilterOptions {
  const prices = listings.map((item) => item.priceValue).filter((v) => v > 0);
  const min = prices.length ? Math.min(...prices) : 0;
  const max = prices.length ? Math.max(...prices) : 0;
  const steps = prices.length ? PRICE_STEPS : [];
  const maxBedrooms = Math.min(5, Math.max(0, ...listings.map((item) => item.bedrooms)));
  const maxParking = Math.min(4, Math.max(0, ...listings.map((item) => item.parking)));

  return {
    types: unique(listings.map((item) => item.type)),
    cities: unique(listings.map((item) => item.city)),
    neighborhoods: unique(listings.map((item) => item.neighborhood)),
    // "De": degraus ate o maior valor; "Ate": degraus a partir do menor valor
    priceFrom: steps.filter((v) => v <= max).map((value) => ({ value, label: formatPriceStep(value) })),
    priceTo: steps.filter((v) => v >= min).map((value) => ({ value, label: formatPriceStep(value) })),
    bedrooms: Array.from({ length: maxBedrooms }, (_, i) => i + 1),
    parking: Array.from({ length: maxParking }, (_, i) => i + 1),
  };
}
