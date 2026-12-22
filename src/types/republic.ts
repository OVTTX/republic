export type ScreenId = "splash" | "signup" | "code" | "home";

export type BottomTabId = "inbox" | "home" | "mail";

export type ModuleId =
  | null
  | "events"
  | "authorize"
  | "facial"
  | "packages"
  | "notices"
  | "occurrences"
  | "rules"
  | "profile";

export interface CondoInfo {
  code: string;
  name: string;
  neighborhood: string;
  unit: string;
  syndic: string;
}

export interface CondoEvent {
  id: string;
  title: string;
  date: string;
  location: string;
  summary: string;
  reminded: boolean;
  rsvp: boolean;
  type: "assembleia" | "sorteio" | "eleicao";
}

export interface AuthorizedPerson {
  id: string;
  name: string;
  role: "Visitante" | "Prestador" | "Entregador" | "Familiar";
  date: string;
  pin: string;
  active: boolean;
}

export interface PackageItem {
  id: string;
  carrier: string;
  description: string;
  arrivedAt: string;
  pickupCode: string;
  pickedUp: boolean;
}

export interface NoticeItem {
  id: string;
  title: string;
  category: "Manutenção" | "Financeiro" | "Segurança" | "Comunidade";
  date: string;
  body: string;
  read: boolean;
}

export interface OccurrenceItem {
  id: string;
  protocol: string;
  title: string;
  category: "Manutenção" | "Barulho" | "Garagem" | "Segurança" | "Limpeza";
  location: string;
  description: string;
  status: "Aberta" | "Em análise" | "Resolvida";
  createdAt: string;
}

export interface RuleSection {
  id: string;
  title: string;
  tag: string;
  items: string[];
}

export interface InboxMessage {
  id: string;
  from: string;
  role: string;
  preview: string;
  body: string;
  time: string;
  unread: boolean;
}

export interface RepublicState {
  screen: ScreenId;
  userName: string;
  provider: "Google" | "Apple" | null;
  condo: CondoInfo;
  facialRegistered: boolean;
  facialUpdatedAt: string | null;
  events: CondoEvent[];
  authorizedPeople: AuthorizedPerson[];
  packages: PackageItem[];
  notices: NoticeItem[];
  occurrences: OccurrenceItem[];
  inbox: InboxMessage[];
}
