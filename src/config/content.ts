/**
 * Textos das paginas, conforme clientes/daniel-peluso/projetos/site-corretor/copy.md (aprovado em 2026-12-01).
 * Voz A: cordial, direta, objetiva. A DP Imoveis fala em terceira pessoa.
 * Regras: sem "alto padrao", sem travessao, sem inventar equipe, filiais ou tempo de empresa,
 * sem promessa de prazo, resultado ou valor. Nao colocar segredos aqui.
 */
import { site } from './site';

export function whatsappUrl(message: string): string {
  return `https://wa.me/${site.whatsapp.number}?text=${encodeURIComponent(message)}`;
}

export const messages = {
  general: site.whatsapp.message,
  evaluation: 'Olá! Gostaria de pedir a avaliação do meu imóvel.',
  about: 'Olá! Gostaria de conversar com a DP Imóveis.',
  builder: (name: string) => `Olá! Gostaria de saber mais sobre as opções da ${name}.`,
} as const;

export const method = {
  title: 'Como a DP Imóveis trabalha',
  lead: 'Um processo claro, do primeiro contato à assinatura.',
  steps: [
    {
      title: 'Conversa direta',
      text: 'Tudo começa por entender o que você precisa: comprar, vender ou investir. A DP Imóveis ouve primeiro e propõe o próximo passo.',
    },
    {
      title: 'Perfil e avaliação',
      text: 'Para quem compra, a busca parte do seu perfil e da rede de parceiros, sem mostrar imóveis fora do que você procura. Para quem vende, o imóvel é avaliado com base no mercado da região.',
    },
    {
      title: 'Visitas e divulgação',
      text: 'As visitas são combinadas no seu horário. O imóvel à venda é divulgado com cuidado, com fotos e informações claras.',
    },
    {
      title: 'Negociação cuidadosa',
      text: 'A negociação é conduzida com transparência, com cada etapa explicada, até a assinatura.',
    },
  ],
} as const;

export interface Builder {
  slug: string;
  /** Nome curto, usado nos chips da home e na mensagem do WhatsApp. */
  name: string;
  /** Primeira linha sob o titulo: tempo de atuacao e onde atua. */
  kicker: string;
  /** Historia: de onde vem a construtora. */
  history: string;
  /** Atuacao: o que faz e onde. */
  activity: string;
  /** Logo ("dark" = logo claro, exige fundo escuro; "light" = logo escuro ou com placa propria). */
  logo: { src: string; width: number; height: number; tone: 'dark' | 'light' };
  images: { src: string; width: number; height: number; alt: string }[];
}

/**
 * Construtoras parceiras (brief do Daniel). Textos pesquisados em fontes publicas em dez/2026
 * (site oficial de cada construtora; fontes e ressalvas em projetos/site-corretor/construtoras-pesquisa.md).
 * Regras: sem empreendimento nominado, sem superlativo, numeros e certificacoes atribuidos
 * ("segundo a propria construtora"), sem "alto padrao".
 * Nomes a confirmar com o Daniel: o brief diz "Concreta" e "MIP"; a empresa de BH e a Concreto
 * (Concreto Engenharia) e a MIP Construtora (nao confundir com a MIP Engenharia, outra empresa do grupo).
 * Logos e imagens: sugestoes tiradas dos sites oficiais; uso sujeito a autorizacao escrita de cada construtora.
 */
const img = (slug: string, n: number) => `/images/construtoras/${slug}/${n}.webp`;

export const builders: Builder[] = [
  {
    slug: 'patrimar',
    name: 'Patrimar',
    kicker: 'Mais de 60 anos de atuação · Belo Horizonte e Nova Lima',
    history:
      'A Patrimar é uma construtora mineira com sede em Belo Horizonte. A própria empresa informa mais de 60 anos de história, e hoje o grupo também atua no Rio de Janeiro e em São Paulo.',
    activity:
      'Desenvolve empreendimentos residenciais e comerciais em bairros como Belvedere, Lourdes, Savassi e Santo Agostinho, em Belo Horizonte, e Vila da Serra e Vila Castela, em Nova Lima.',
    logo: { src: '/logo/construtoras/patrimar.svg', width: 162, height: 39, tone: 'light' },
    images: [
      { src: img('patrimar', 1), width: 360, height: 480, alt: 'Torre residencial ao anoitecer, em imagem de projeto da Patrimar' },
      { src: img('patrimar', 2), width: 360, height: 480, alt: 'Torre residencial ao pôr do sol, em imagem de projeto da Patrimar' },
      { src: img('patrimar', 3), width: 400, height: 400, alt: 'Fachada de vidro de edifício da Patrimar em Belo Horizonte' },
    ],
  },
  {
    slug: 'lage',
    name: 'Lage',
    kicker: 'Desde 2000 · Belo Horizonte',
    history:
      'A Construtora Lage, com sede em Belo Horizonte, atua desde 2000 na incorporação e construção de edifícios residenciais.',
    activity:
      'Desenvolve apartamentos e casas em bairros como Santo Antônio, Sion, Anchieta, Cidade Nova e Silveira. Segundo a própria construtora, são mais de 80 edifícios e mais de mil imóveis entregues, com mais de 160 mil m² construídos.',
    logo: { src: '/logo/construtoras/lage.svg', width: 133, height: 34, tone: 'light' },
    images: [
      { src: img('lage', 1), width: 800, height: 1000, alt: 'Fachada de edifício residencial da Lage, em imagem de projeto' },
      { src: img('lage', 2), width: 800, height: 1000, alt: 'Edifício residencial da Lage com fachada clara, em imagem de projeto' },
      { src: img('lage', 3), width: 667, height: 1000, alt: 'Torre residencial da Lage ao entardecer, em imagem de projeto' },
    ],
  },
  {
    slug: 'capanema',
    name: 'Capanema',
    kicker: 'Desde 2004 · Belo Horizonte e Nova Lima',
    history:
      'A Capanema Empreendimentos, com sede no Belvedere, em Belo Horizonte, conta no próprio site que nasceu em 2004 e atua no mercado residencial.',
    activity:
      'O portfólio reúne, segundo a incorporadora, 26 empreendimentos lançados entre 2013 e 2026, de studios a apartamentos de quatro quartos e coberturas, em bairros como Savassi, Santa Lúcia, Sion, Anchieta e Gutierrez, em Belo Horizonte, e no Vale do Sereno, em Nova Lima.',
    logo: { src: '/logo/construtoras/capanema.svg', width: 226, height: 59, tone: 'dark' },
    images: [
      { src: img('capanema', 1), width: 800, height: 1000, alt: 'Torre residencial entre árvores, em imagem de projeto da Capanema' },
      { src: img('capanema', 2), width: 563, height: 1000, alt: 'Torre residencial escura ao entardecer, em imagem de projeto da Capanema' },
      { src: img('capanema', 3), width: 350, height: 437, alt: 'Edifício residencial iluminado ao anoitecer, em imagem de projeto da Capanema' },
    ],
  },
  {
    slug: 'concreto',
    name: 'Concreto',
    kicker: 'Desde 1976 · Belo Horizonte e Nova Lima',
    history:
      'A Concreto Engenharia, também conhecida como Grupo Concreto, é uma empresa mineira de origem familiar, em atividade desde 1976, segundo o próprio site.',
    activity:
      'Além de edifícios residenciais e comerciais, o grupo desenvolve loteamentos, coworking, hotéis, shopping centers e obras industriais. Em Belo Horizonte e Nova Lima, tem empreendimentos na Savassi, em Funcionários, Lourdes, Belvedere e Vila da Serra.',
    logo: { src: '/logo/construtoras/concreto.svg', width: 170, height: 48, tone: 'light' },
    images: [
      { src: img('concreto', 1), width: 620, height: 620, alt: 'Torre de vidro azul em Belo Horizonte, em imagem da Concreto' },
      { src: img('concreto', 2), width: 640, height: 640, alt: 'Torre residencial com varandas ao entardecer, em imagem de projeto da Concreto' },
      { src: img('concreto', 3), width: 620, height: 620, alt: 'Edifício residencial com varandas e palmeiras, em imagem de projeto da Concreto' },
    ],
  },
  {
    slug: 'mip',
    name: 'MIP Construtora',
    kicker: 'Desde 1992 · Belo Horizonte',
    history:
      'A MIP Construtora é a incorporadora do Grupo MIP, de Belo Horizonte, fundada em 1992.',
    activity:
      'Atua na incorporação, construção, comercialização e pós-venda de empreendimentos residenciais e comerciais, em bairros como Santo Agostinho, Lourdes, Savassi, Funcionários, Estoril e Buritis. Segundo a própria empresa, tem certificações ISO 9001 e ISO 45001 e PBQP-H nível A.',
    logo: { src: '/logo/construtoras/mip.png', width: 743, height: 268, tone: 'dark' },
    images: [
      { src: img('mip', 1), width: 1000, height: 667, alt: 'Torre clara entre árvores em Belo Horizonte, em imagem da MIP Construtora' },
      { src: img('mip', 2), width: 1000, height: 559, alt: 'Fachada com colunas de edifício da MIP Construtora, em imagem de projeto' },
      { src: img('mip', 3), width: 1000, height: 667, alt: 'Hall de entrada de edifício comercial da MIP Construtora' },
    ],
  },
  {
    slug: 'conartes',
    name: 'Conartes',
    kicker: 'Mais de 40 anos · Belo Horizonte e Nova Lima',
    history:
      'A Conartes Engenharia atua em Belo Horizonte e Nova Lima há mais de quatro décadas, segundo a própria empresa. Em 1998, ainda segundo ela, foi uma das primeiras construtoras do país a receber a certificação ISO 9001.',
    activity:
      'Desenvolve imóveis residenciais e corporativos em bairros como Savassi, Funcionários e Belvedere, em Belo Horizonte, e Vale do Sereno e Vila da Serra, em Nova Lima. O grupo também atua em engenharia, transportes e hotelaria.',
    logo: { src: '/logo/construtoras/conartes.svg', width: 473, height: 81, tone: 'dark' },
    images: [
      { src: img('conartes', 1), width: 525, height: 1000, alt: 'Torre residencial de vidro e pedra, em imagem de projeto da Conartes' },
      { src: img('conartes', 2), width: 1000, height: 667, alt: 'Galeria com colunas de edifício corporativo da Conartes' },
      { src: img('conartes', 3), width: 1000, height: 667, alt: 'Hall de entrada de edifício corporativo da Conartes' },
    ],
  },
];

export const evaluation = {
  title: 'Avaliação do imóvel',
  lead: 'Antes de anunciar, é importante saber como o mercado enxerga o seu imóvel. A DP Imóveis faz essa leitura com você, passo a passo.',
  steps: [
    { title: 'Conversa inicial', text: 'Você conta sobre o imóvel e o seu objetivo, por WhatsApp ou em uma visita combinada.' },
    { title: 'Visita ao imóvel', text: 'A DP Imóveis conhece o imóvel pessoalmente e registra o que o valoriza.' },
    { title: 'Leitura do mercado', text: 'O imóvel é comparado com outros da mesma região e do mesmo perfil.' },
    {
      title: 'Preço e estratégia',
      text: 'A DP Imóveis apresenta uma sugestão de preço de anúncio e a estratégia de venda. A decisão final é sua.',
    },
    {
      title: 'Divulgação e acompanhamento',
      text: 'Com o combinado, o imóvel é divulgado e você acompanha o andamento das visitas e propostas.',
    },
  ],
  quickTitle: 'Para agilizar',
  quick: ['Endereço e tipo do imóvel', 'Metragem e número de quartos e vagas', 'Valor do condomínio e do IPTU', 'Fotos, se tiver'],
  note: 'A avaliação de mercado orienta o preço de anúncio e não substitui laudo técnico de engenheiro ou perito, quando ele for exigido.',
} as const;

export const about = {
  title: 'Sobre a DP Imóveis',
  lead: 'A DP Imóveis é uma consultoria imobiliária em Belo Horizonte (Centro-Sul) e Nova Lima, para quem quer comprar, vender ou investir em imóveis.',
  whoTitle: 'Quem está à frente',
  who: [
    'Daniel Peluso é corretor de imóveis há 13 anos.',
    'Conhece o mercado da região e identifica com rapidez o perfil de cada cliente, o que poupa tempo na busca.',
    'Conta com uma rede de parceiros para encontrar o imóvel certo com mais agilidade.',
  ],
  valuesTitle: 'Como a DP Imóveis atende',
  values: [
    { title: 'Compromissada', text: 'Retorno claro a cada etapa do atendimento.' },
    { title: 'Respeitosa', text: 'Atendimento que respeita o seu tempo e a sua decisão.' },
    { title: 'Assertiva', text: 'Orientação direta, com os próximos passos definidos.' },
  ],
  channelsTitle: 'Canais',
} as const;

/** Depoimentos autorizados (A20). Vazio = o bloco nao aparece. Maximo 5. */
export const testimonials: { text: string; name: string; context?: string }[] = [];
