/**
 * Busca o feed XML do CRM (XML-FEED-v1) e grava .cache/listings.xml (fora de public: o feed bruto, com rua e demais campos, nunca vai para o site publicado).
 *
 * Local (sem CI): sem LISTINGS_FEED_URL ou com falha, usa o mock de desenvolvimento.
 * CI / Cloudflare Pages / GitHub Actions: NUNCA usa mock. Sem feed, feed com erro ou feed
 * marcado como mock, o build falha de proposito (melhor sem deploy do que site com imoveis ficticios).
 *
 * O token do feed vai na URL: nunca imprimir a URL nos logs.
 * Uso: node scripts/fetch-listings.mjs
 */
import { copyFile, mkdir, writeFile, access, rm } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

const destinationPath = resolve(process.cwd(), '.cache/listings.xml');
const mockPath = resolve(process.cwd(), 'mock/listings-mock.xml');
const feedUrl = process.env.LISTINGS_FEED_URL?.trim();

const isCiOrPages =
  process.env.CF_PAGES === '1' || process.env.CI === 'true' || process.env.GITHUB_ACTIONS === 'true';

async function ensureOutputDir() {
  await mkdir(dirname(destinationPath), { recursive: true });
}

function fail(reason) {
  console.error(`[listings] FATAL: ${reason}. Recusando o mock em CI/Pages (publicaria imoveis ficticios).`);
  process.exitCode = 1;
}

// Excecao unica: a previa em GitHub Pages (workflow deploy-pages.yml) usa o mock de proposito, com
// ALLOW_MOCK_PREVIEW=1. Nunca vale junto com PUBLIC_ENV=production (o site final).
const allowMockPreview =
  process.env.ALLOW_MOCK_PREVIEW === '1' && process.env.PUBLIC_ENV !== 'production';

async function useMock(reason) {
  if (isCiOrPages && !allowMockPreview) {
    fail(reason);
    return;
  }
  await ensureOutputDir();
  try {
    await access(mockPath);
  } catch {
    console.warn(`[listings] ${reason}. Mock ausente (${mockPath}); skip.`);
    return;
  }
  await copyFile(mockPath, destinationPath);
  console.warn(`[listings] ${reason}. Usando o mock de desenvolvimento (dados ficticios).`);
}

async function fetchRemoteFeed(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} ${response.statusText}`.trim());
  }

  const xml = await response.text();
  if (!xml.trim()) {
    throw new Error('resposta vazia');
  }
  if (/source="mock-(?:dev|local)"/.test(xml)) {
    throw new Error('o feed remoto esta marcado como mock; recusando publicar');
  }
  if (!/<listings[\s>]/.test(xml)) {
    throw new Error('resposta nao parece o XML de imoveis (sem <listings>)');
  }

  await ensureOutputDir();
  await writeFile(destinationPath, xml, 'utf8');
  const count = (xml.match(/<listing>/g) || []).length;
  console.log(`[listings] Feed carregado (${count} imoveis) em .cache/listings.xml.`);
  if (count === 0) {
    console.warn('[listings] AVISO: o feed veio com 0 imoveis; o site vai mostrar a mensagem de lista vazia.');
  }

  // No deploy, o mock e as fotos de exemplo nao podem ir para o ar (so existem para desenvolvimento local).
  if (isCiOrPages) {
    await rm(resolve(process.cwd(), 'public/images/listings/mock'), { recursive: true, force: true });
  }
}

async function main() {
  if (!feedUrl) {
    await useMock('LISTINGS_FEED_URL nao definida');
    return;
  }
  try {
    await fetchRemoteFeed(feedUrl);
  } catch (error) {
    // a mensagem nao inclui a URL (token)
    const message = error instanceof Error ? error.message : String(error);
    await useMock(`Falha ao buscar o feed remoto (${message})`);
  }
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`[listings] Erro inesperado: ${message}`);
  process.exitCode = 1;
});
