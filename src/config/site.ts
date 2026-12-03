/**
 * Configuracao do site DP Imoveis.
 * Nao colocar segredos aqui (token do feed vai em .env e nos secrets do CI).
 *
 * CRECI: unico lugar do site. Quando a empresa for formalizada e o CRECI PJ chegar,
 * trocar so este bloco (ver clientes/daniel-peluso/compliance/ciencia-risco-creci.md).
 * Regras: sem "J", sem LTDA, CNPJ ou afirmacao de empresa registrada ate receber os dados.
 */
const responsible = {
  name: 'Daniel Peluso',
  role: 'Corretor de imóveis',
  creci: 'CRECI 36.363-MG',
} as const;

export const site = {
  name: 'DP Imóveis',
  descriptor: 'Consultoria Imobiliária',
  tagline: 'Transformando sonhos em novos endereços.',
  supportingLine:
    'Compra e venda de imóveis com atendimento direto, processo claro e negociação cuidadosa.',
  domain: 'https://dpimoveismg.com.br',
  locale: 'pt-BR',
  region: 'BH Centro-Sul e Nova Lima',
  areaServed: ['Belo Horizonte', 'Nova Lima'] as const,
  responsible,
  /** Linha de identificacao profissional: rodape e toda pagina publica. */
  creciLine: `${responsible.name} · ${responsible.role} · ${responsible.creci}`,
  whatsapp: {
    number: '5531984691047',
    message: 'Olá! Vim pelo site da DP Imóveis e gostaria de mais informações.',
  },
  contact: {
    // E-mail profissional no dominio ainda nao existe (pesquisa de hospedagem pendente).
    email: '',
    phone: '(31) 98469-1047',
    phoneIntl: '+55 31 98469-1047',
  },
  social: {
    instagram: 'https://www.instagram.com/danielpeluso.imoveis',
    facebook: '',
    linkedin: '',
  },
} as const;

export type SiteConfig = typeof site;
