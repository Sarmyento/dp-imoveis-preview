// Gera os ícones PNG a partir do monograma (public/favicon.svg): rodar de novo se o monograma mudar.
// Uso: npm run icons
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import sharp from 'sharp';

const root = resolve(process.cwd());
const svg = await readFile(resolve(root, 'public/favicon.svg'));
const targets = [
  ['public/favicon-48.png', 48],
  ['public/apple-touch-icon.png', 180],
  ['public/logo/dp-imoveis-monograma-512.png', 512],
];
for (const [rel, size] of targets) {
  await sharp(svg, { density: 384 }).resize(size, size).png({ compressionLevel: 9 }).toFile(resolve(root, rel));
  console.log(`[icons] ${rel} (${size}x${size})`);
}
