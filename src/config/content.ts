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

/** Nomes das construtoras parceiras (brief). Sem logo ate a autorizacao de uso das marcas. */
export const builders = ['Patrimar', 'Lage', 'Capanema', 'Concreta', 'MIP', 'Conartes'] as const;

/** Texto provisorio igual para todas: nenhum fato novo ate o Daniel enviar o resumo de cada uma. */
export const builderText = 'Parceira da DP Imóveis. Pergunte pelas opções que combinam com o seu perfil.';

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
