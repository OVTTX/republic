import type { CondoInfo, RepublicState, RuleSection } from "@/types/republic";

export const DEMO_CONDO_CODE = "041928";

export const KNOWN_CONDOS: Record<string, CondoInfo> = {
  "041928": {
    code: "041928",
    name: "Condomínio Jardim Sul",
    neighborhood: "Morumbí",
    unit: "Ap. 82 · Torre A",
    syndic: "Ap. 41 (Síndico)",
  },
  "102030": {
    code: "102030",
    name: "Residencial Jardins Europa",
    neighborhood: "Pinheiros",
    unit: "Ap. 114 · Torre Sul",
    syndic: "Ap. 12 (Síndica)",
  },
  "889900": {
    code: "889900",
    name: "Edifício Vista Parque",
    neighborhood: "Vila Nova Conceição",
    unit: "Ap. 51 · Bloco Único",
    syndic: "Ap. 91 (Síndico)",
  },
};

export const INITIAL_REPUBLIC_STATE: RepublicState = {
  screen: "splash",
  userName: "Vitor",
  provider: null,
  condo: KNOWN_CONDOS[DEMO_CONDO_CODE],
  facialRegistered: false,
  facialUpdatedAt: null,
  events: [
    {
      id: "evt-1",
      title: "Sorteio de vagas: 21/01/2026 - Estacionamento -1",
      date: "21/01/2026 · 19h30",
      location: "Estacionamento -1 · Subsolo",
      summary:
        "Sorteio auditável das vagas cobertas e livres para o biênio 2026–2027 com registro digital em ata.",
      reminded: false,
      rsvp: true,
      type: "sorteio",
    },
    {
      id: "evt-2",
      title: "Balanço financeiro e reformas - Ap. 41 (síndico)",
      date: "28/01/2026 · 20h00",
      location: "Salão de Festas · Térreo",
      summary:
        "Prestação de contas trimestral, fundo de reserva e votação da revitalização do hall e iluminação LED.",
      reminded: false,
      rsvp: false,
      type: "assembleia",
    },
    {
      id: "evt-3",
      title: "Eleição do síndico - Random do App Republic",
      date: "04/02/2026 · 19h00",
      location: "Votação 100% digital no App Republic",
      summary:
        "Escolha transparente da nova gestão com verificação por unidade e apuração instantânea no Republic.",
      reminded: false,
      rsvp: false,
      type: "eleicao",
    },
  ],
  authorizedPeople: [
    {
      id: "auth-1",
      name: "Marina Duarte",
      role: "Visitante",
      date: "Hoje · até 22h00",
      pin: "482-910",
      active: true,
    },
    {
      id: "auth-2",
      name: "Carlos Técnico Fibra",
      role: "Prestador",
      date: "Amanhã · 09h às 13h",
      pin: "719-304",
      active: true,
    },
  ],
  packages: [
    {
      id: "pkg-1",
      carrier: "Mercado Livre",
      description: "Caixa média · Portaria Principal",
      arrivedAt: "Hoje às 14:18",
      pickupCode: "REP-492",
      pickedUp: false,
    },
    {
      id: "pkg-2",
      carrier: "Amazon Prime",
      description: "Envelope acolchoado · Armário 04",
      arrivedAt: "Ontem às 18:42",
      pickupCode: "REP-318",
      pickedUp: false,
    },
    {
      id: "pkg-3",
      carrier: "Correios SEDEX",
      description: "Correspondência registrada",
      arrivedAt: "18/12 às 11:05",
      pickupCode: "REP-105",
      pickedUp: true,
    },
  ],
  notices: [
    {
      id: "not-1",
      title: "Manutenção preventiva do elevador social",
      category: "Manutenção",
      date: "Hoje · 09:30",
      body: "Na quinta-feira, das 09h às 11h30, o elevador social da Torre A passará por inspeção técnica programada. O elevador de serviço funcionará normalmente.",
      read: false,
    },
    {
      id: "not-2",
      title: "Novo fluxo digital de autorização de visitantes",
      category: "Segurança",
      date: "Ontem · 17:15",
      body: "A portaria agora valida códigos gerados pelo Republic em menos de 3 segundos. Cadastre seus convidados diretamente em 'autorizar pessoas'.",
      read: false,
    },
    {
      id: "not-3",
      title: "Demonstrativo de contas de dezembro disponível",
      category: "Financeiro",
      date: "19/12 · 14:00",
      body: "O balancete consolidado já pode ser consultado antes da assembleia de balanço financeiro e reformas conduzida pelo síndico (Ap. 41).",
      read: true,
    },
  ],
  occurrences: [
    {
      id: "occ-1",
      protocol: "#RP-2041",
      title: "Sensor de luz piscando no hall do 8º andar",
      category: "Manutenção",
      location: "Torre A · 8º andar",
      description:
        "A luminária próxima ao elevador social aciona com atraso à noite.",
      status: "Em análise",
      createdAt: "Ontem · 21:10",
    },
    {
      id: "occ-2",
      protocol: "#RP-1988",
      title: "Portão da garagem -1 fechando mais lento",
      category: "Garagem",
      location: "Estacionamento -1",
      description: "Verificação de lubrificação e calibração do motor.",
      status: "Resolvida",
      createdAt: "14/12 · 08:40",
    },
  ],
  inbox: [],
};

export const CONDO_RULES: RuleSection[] = [
  {
    id: "rule-silencio",
    title: "Horário de Silêncio e Convivência",
    tag: "Art. 12",
    items: [
      "Silêncio obrigatório todos os dias das 22h00 às 08h00.",
      "Obras e reformas são permitidas de segunda a sexta das 08h30 às 17h30 e sábados das 09h00 às 13h00, mediante aviso prévio no Republic.",
      "Som em áreas comuns deve respeitar limite acústico que não incomode unidades vizinhas.",
    ],
  },
  {
    id: "rule-acesso",
    title: "Portaria, Visitantes e Cadastro Facial",
    tag: "Art. 19",
    items: [
      "Moradores com cadastro facial ativo têm acesso liberado nas catracas e portões de pedestres.",
      "Visitantes e prestadores devem ser pré-autorizados em 'autorizar pessoas' para agilizar a entrada.",
      "Entregadores de aplicativos permanecem na área dedicada da portaria; entregas grandes requerem autorização do morador.",
    ],
  },
  {
    id: "rule-garagem",
    title: "Garagem e Sorteio de Vagas",
    tag: "Art. 27",
    items: [
      "Velocidade máxima interna de 10 km/h com faróis acesos.",
      "É proibida a guarda de móveis, bicicletas soltas ou materiais inflamáveis nas vagas.",
      "O sorteio bienal ocorre com presença ou procuração digital registrada pelo app Republic.",
    ],
  },
  {
    id: "rule-pets",
    title: "Pets e Áreas Comuns",
    tag: "Art. 34",
    items: [
      "Animais de estimação são bem-vindos e devem circular com guia nas áreas comuns.",
      "Dê preferência ao elevador de serviço sempre que acompanhado de pets ou volumes.",
      "Mantenha o pet place e os jardins limpos utilizando os coletores disponíveis.",
    ],
  },
];
