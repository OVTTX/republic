export interface RuleSection {
  id: string;
  title: string;
  tag: string;
  items: string[];
}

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
