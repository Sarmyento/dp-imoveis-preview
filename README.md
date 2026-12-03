# Site DP Imóveis (Daniel Peluso)

Site Astro 7 estático da DP Imóveis (consultoria imobiliária, BH Centro-Sul e Nova Lima), com catálogo vindo do feed XML do CRM no build. Hospedagem prevista: Cloudflare Pages do cliente, domínio `dpimoveismg.com.br`. Deploy só pelo Cristiano.

Docs do projeto (brief, plano, QA, estado) ficam no OneDrive: `clientes/daniel-peluso/projetos/site-corretor/`. Este repositório só tem código.

## Comandos

```powershell
npm install
npm run dev        # http://localhost:4321
npm run build      # prebuild: otimiza imagens, busca o feed, otimiza fotos do feed
npm run preview
npm run audit:seo  # depois do build: confere title, canonical, OG, JSON-LD, links, sitemap
npm run icons      # regera favicon-48, apple-touch-icon e logo 512 a partir de public/favicon.svg
npm run apply-brand -- C:\Users\sarmy\OneDrive\Claude\sarmy\clientes\daniel-peluso\marca\brand.json
```

Node 22.12 ou superior (`.nvmrc`).

## Variáveis de ambiente

Só nomes aqui; valores em `.env` local (ignorado pelo git), no secret do GitHub e na variável da Cloudflare Pages. Modelo em `.env.example`.

| Nome | Para quê |
|---|---|
| `PUBLIC_SITE_URL` | URL canônica (padrão `https://dpimoveismg.com.br`) |
| `PUBLIC_ENV` | `production` só no go-live (Cloudflare). Sem ela o build sai como **prévia**: `noindex`, `robots` com `Disallow: /`, sem sitemap, sem métricas e com aviso no topo. Com `production` o build recusa o feed de exemplo |
| `PUBLIC_BASE_PATH` | Só na prévia do GitHub Pages (`/dp-imoveis-preview/`). Em produção, vazia |
| `ALLOW_MOCK_PREVIEW` | `1` só no workflow da prévia: deixa o CI usar o feed de exemplo. Ignorada com `PUBLIC_ENV=production` |
| `LISTINGS_FEED_URL` | Feed XML do tenant do Daniel no CRM (leva token: segredo). Sem ela, o build local usa o mock; em CI/Pages o build falha de propósito |

## Regras do projeto

- **Identidade:** `brand.json` do cliente (Azul Noite e Prata, Cinzel + Source Sans 3). Paleta Sarmy proibida. Sem dourado, amarelo, vermelho. Sem "alto padrão".
- **Posicionamento:** imobiliária (DP Imóveis). Não inventar equipe, filiais ou tempo de empresa.
- **CRECI:** só em `src/config/site.ts`. "Daniel Peluso · Corretor de imóveis · CRECI 36.363-MG" em toda página pública. Sem "J", LTDA ou CNPJ até receber os dados da empresa.
- **Texto público:** sem travessão. Sem custo de produção.
- **Leads (V1):** WhatsApp. Sem formulário com banco.
- **Segredos:** nada de token no repositório nem em chat.

## Prévia para aprovação (GitHub Pages)

Prévia: https://sarmyento.github.io/dp-imoveis-preview/ (imóveis de exemplo, `noindex`, aviso no topo). Publicada pelo workflow `.github/workflows/deploy-pages.yml` a cada push na `main` (branch `gh-pages`). **Não é o site final**: o go-live (Cloudflare Pages, domínio próprio, feed real, `PUBLIC_ENV=production`) é feito só pelo Cristiano.

Todo link e asset interno passa por `withBase` (`src/lib/url.ts`); não escrever `href="/..."` direto.

## Estado

Blocos 5a a 5e, 7 (SEO final) e 8 (QA, A13 = 91, Lighthouse 100) feitos: base, layout, feed e busca, movimento moderado (CSS), home real (hero, busca com cartão sobreposto, lista de todos os imóveis, método, construtoras, depoimentos só com texto autorizado, chamada final) e páginas Avaliação, Construtoras, Sobre, Privacidade e 404. Bloco 9 (apresentação) entregue; próximo é a aprovação do Cristiano (deploy e DNS só ele). Cada bloco com confirmação do Cristiano.

Rotas: `/`, `/imovel/[codigo]`, `/avaliacao`, `/construtoras`, `/sobre`, `/privacidade`, `/404`. Não existe `/imoveis`.

Textos em `src/config/content.ts` (copy aprovado em `clientes/daniel-peluso/projetos/site-corretor/copy.md`). Depoimentos: preencher `testimonials` só com texto autorizado (A20). A página de privacidade é rascunho: só publicar depois da revisão do A20.

## Feed e mock

- `npm run dev` e `npm run build` locais usam `mock/listings-mock.xml` (14 imóveis fictícios, fotos de exemplo em `public/images/listings/mock/`) quando não há `LISTINGS_FEED_URL`.
- Em CI/Cloudflare Pages o build **falha** sem feed real ou com feed marcado como mock, e remove o mock do pacote publicado.
- O feed bruto fica em `.cache/listings.xml` (ignorado pelo git e fora de `public/`): ele traz a rua e outros campos que o site não exibe e não pode ser publicado em `/data`.
- A foto de capa de cada imóvel do feed vira `-og.jpg` (1200x630) no prebuild, usada no `og:image` da ficha. O mock cai no `og-default.png`.
- A rua do imóvel vem no feed mas **não é exibida** (só bairro e cidade) até o Cristiano e o Daniel decidirem.
