import "dotenv/config";
import { eq } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "./index";
import { condoRules, condos, events, notices } from "./schema";
import { CONDO_RULES } from "../data/republicData";

async function seed() {
  if (!isDatabaseConfigured()) {
    console.error("DATABASE_URL não configurada no ambiente.");
    process.exit(1);
  }

  const db = getDb();
  const existing = await db
    .select()
    .from(condos)
    .where(eq(condos.code, "041928"))
    .limit(1);

  if (existing.length > 0) {
    console.log("Condomínio Jardim Sul (041928) já existe no banco.");
    return;
  }

  const condoId = "condo_jardim_sul_demo";

  await db.insert(condos).values({
    id: condoId,
    code: "041928",
    name: "Condomínio Jardim Sul",
    neighborhood: "Morumbí",
    city: "São Paulo - SP",
    address: "Av. Giovanni Gronchi, 5819 - Morumbi",
  });

  await db.insert(events).values([
    {
      id: "evt_seed_1",
      condoId,
      title: "Sorteio de vagas: 21/01/2026 - Estacionamento -1",
      description:
        "Sorteio auditável das vagas cobertas e livres para o biênio 2026–2027 com registro digital em ata.",
      location: "Estacionamento -1 · Subsolo",
      eventDate: "21/01/2026 · 19h30",
      type: "sorteio",
    },
    {
      id: "evt_seed_2",
      condoId,
      title: "Balanço financeiro e reformas - Ap. 41 (síndico)",
      description:
        "Prestação de contas trimestral, fundo de reserva e votação da revitalização do hall e iluminação LED.",
      location: "Salão de Festas · Térreo",
      eventDate: "28/01/2026 · 20h00",
      type: "assembleia",
    },
    {
      id: "evt_seed_3",
      condoId,
      title: "Eleição do síndico - Random do App Republic",
      description:
        "Escolha transparente da nova gestão com verificação por unidade e apuração instantânea no Republic.",
      location: "Votação 100% digital no App Republic",
      eventDate: "04/02/2026 · 19h00",
      type: "eleicao",
    },
  ]);

  await db.insert(notices).values([
    {
      id: "not_seed_1",
      condoId,
      title: "Manutenção preventiva do elevador social",
      category: "Manutenção",
      body: "Na quinta-feira, das 09h às 11h30, o elevador social da Torre A passará por inspeção técnica programada. O elevador de serviço funcionará normalmente.",
      authorName: "Síndico · Ap. 41",
    },
    {
      id: "not_seed_2",
      condoId,
      title: "Novo fluxo digital de autorização de visitantes",
      category: "Segurança",
      body: "A portaria agora valida códigos gerados pelo Republic em menos de 3 segundos. Cadastre seus convidados diretamente em 'autorizar pessoas'.",
      authorName: "Portaria 24h",
    },
  ]);

  await db.insert(condoRules).values(
    CONDO_RULES.map((rule, idx) => ({
      id: `rule_seed_${idx + 1}`,
      condoId,
      articleTag: rule.tag,
      title: rule.title,
      items: rule.items,
      sortOrder: idx,
    }))
  );

  console.log("Seed concluído: Condomínio Jardim Sul | Morumbí (código 041928)");
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
