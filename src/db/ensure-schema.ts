import "dotenv/config";
import { neon } from "@neondatabase/serverless";
import { CONDO_RULES } from "../data/republicData";

export async function ensureSchema() {
  const url = process.env.DATABASE_URL?.trim();
  if (!url || !url.startsWith("postgres")) {
    console.log("[republic-db] DATABASE_URL ausente — pulando migração automática.");
    return;
  }

  const sql = neon(url);

  // Better Auth core tables
  await sql`
    CREATE TABLE IF NOT EXISTS "user" (
      "id" text PRIMARY KEY NOT NULL,
      "name" text NOT NULL,
      "email" text NOT NULL UNIQUE,
      "email_verified" boolean DEFAULT false NOT NULL,
      "image" text,
      "created_at" timestamp DEFAULT now() NOT NULL,
      "updated_at" timestamp DEFAULT now() NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS "session" (
      "id" text PRIMARY KEY NOT NULL,
      "expires_at" timestamp NOT NULL,
      "token" text NOT NULL UNIQUE,
      "created_at" timestamp DEFAULT now() NOT NULL,
      "updated_at" timestamp DEFAULT now() NOT NULL,
      "ip_address" text,
      "user_agent" text,
      "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS "account" (
      "id" text PRIMARY KEY NOT NULL,
      "account_id" text NOT NULL,
      "provider_id" text NOT NULL,
      "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
      "access_token" text,
      "refresh_token" text,
      "id_token" text,
      "access_token_expires_at" timestamp,
      "refresh_token_expires_at" timestamp,
      "scope" text,
      "password" text,
      "created_at" timestamp DEFAULT now() NOT NULL,
      "updated_at" timestamp DEFAULT now() NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS "verification" (
      "id" text PRIMARY KEY NOT NULL,
      "identifier" text NOT NULL,
      "value" text NOT NULL,
      "expires_at" timestamp NOT NULL,
      "created_at" timestamp DEFAULT now() NOT NULL,
      "updated_at" timestamp DEFAULT now() NOT NULL
    )
  `;

  // Republic Multi-Tenant Condo tables
  await sql`
    CREATE TABLE IF NOT EXISTS "condos" (
      "id" text PRIMARY KEY NOT NULL,
      "code" varchar(6) NOT NULL UNIQUE,
      "name" text NOT NULL,
      "neighborhood" text NOT NULL,
      "city" text DEFAULT 'São Paulo - SP' NOT NULL,
      "address" text,
      "created_by_user_id" text REFERENCES "user"("id") ON DELETE SET NULL,
      "created_at" timestamp DEFAULT now() NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS "memberships" (
      "id" text PRIMARY KEY NOT NULL,
      "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
      "condo_id" text NOT NULL REFERENCES "condos"("id") ON DELETE CASCADE,
      "role" varchar(24) DEFAULT 'resident' NOT NULL,
      "unit" text NOT NULL,
      "facial_enabled" boolean DEFAULT false NOT NULL,
      "facial_updated_at" timestamp,
      "is_active" boolean DEFAULT true NOT NULL,
      "created_at" timestamp DEFAULT now() NOT NULL
    )
  `;

  await sql`
    CREATE UNIQUE INDEX IF NOT EXISTS "memberships_user_condo_idx"
    ON "memberships" ("user_id", "condo_id")
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS "events" (
      "id" text PRIMARY KEY NOT NULL,
      "condo_id" text NOT NULL REFERENCES "condos"("id") ON DELETE CASCADE,
      "title" text NOT NULL,
      "description" text NOT NULL,
      "location" text NOT NULL,
      "event_date" text NOT NULL,
      "type" varchar(24) DEFAULT 'assembleia' NOT NULL,
      "created_by_user_id" text REFERENCES "user"("id") ON DELETE SET NULL,
      "created_at" timestamp DEFAULT now() NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS "event_rsvps" (
      "id" text PRIMARY KEY NOT NULL,
      "event_id" text NOT NULL REFERENCES "events"("id") ON DELETE CASCADE,
      "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
      "reminded" boolean DEFAULT false NOT NULL,
      "attending" boolean DEFAULT false NOT NULL,
      "updated_at" timestamp DEFAULT now() NOT NULL
    )
  `;

  await sql`
    CREATE UNIQUE INDEX IF NOT EXISTS "event_rsvps_event_user_idx"
    ON "event_rsvps" ("event_id", "user_id")
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS "authorizations" (
      "id" text PRIMARY KEY NOT NULL,
      "condo_id" text NOT NULL REFERENCES "condos"("id") ON DELETE CASCADE,
      "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
      "unit" text NOT NULL,
      "visitor_name" text NOT NULL,
      "visitor_role" varchar(32) DEFAULT 'Visitante' NOT NULL,
      "valid_label" text NOT NULL,
      "pin" varchar(12) NOT NULL,
      "status" varchar(20) DEFAULT 'active' NOT NULL,
      "checked_in_at" timestamp,
      "created_at" timestamp DEFAULT now() NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS "packages" (
      "id" text PRIMARY KEY NOT NULL,
      "condo_id" text NOT NULL REFERENCES "condos"("id") ON DELETE CASCADE,
      "recipient_user_id" text REFERENCES "user"("id") ON DELETE SET NULL,
      "unit" text NOT NULL,
      "carrier" text NOT NULL,
      "description" text NOT NULL,
      "pickup_code" varchar(16) NOT NULL,
      "status" varchar(20) DEFAULT 'waiting' NOT NULL,
      "arrived_at" timestamp DEFAULT now() NOT NULL,
      "picked_up_at" timestamp
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS "notices" (
      "id" text PRIMARY KEY NOT NULL,
      "condo_id" text NOT NULL REFERENCES "condos"("id") ON DELETE CASCADE,
      "title" text NOT NULL,
      "category" varchar(32) DEFAULT 'Comunidade' NOT NULL,
      "body" text NOT NULL,
      "author_name" text NOT NULL,
      "created_at" timestamp DEFAULT now() NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS "occurrences" (
      "id" text PRIMARY KEY NOT NULL,
      "condo_id" text NOT NULL REFERENCES "condos"("id") ON DELETE CASCADE,
      "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
      "unit" text NOT NULL,
      "protocol" varchar(20) NOT NULL,
      "title" text NOT NULL,
      "category" varchar(32) DEFAULT 'Manutenção' NOT NULL,
      "location" text NOT NULL,
      "description" text NOT NULL,
      "status" varchar(24) DEFAULT 'Aberta' NOT NULL,
      "admin_note" text,
      "created_at" timestamp DEFAULT now() NOT NULL,
      "updated_at" timestamp DEFAULT now() NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS "inbox_messages" (
      "id" text PRIMARY KEY NOT NULL,
      "condo_id" text NOT NULL REFERENCES "condos"("id") ON DELETE CASCADE,
      "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
      "sender_name" text NOT NULL,
      "sender_role" varchar(32) NOT NULL,
      "recipient_label" text NOT NULL,
      "body" text NOT NULL,
      "unread_by_resident" boolean DEFAULT false NOT NULL,
      "created_at" timestamp DEFAULT now() NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS "condo_rules" (
      "id" text PRIMARY KEY NOT NULL,
      "condo_id" text NOT NULL REFERENCES "condos"("id") ON DELETE CASCADE,
      "article_tag" varchar(24) NOT NULL,
      "title" text NOT NULL,
      "items" jsonb NOT NULL,
      "sort_order" integer DEFAULT 0 NOT NULL,
      "created_at" timestamp DEFAULT now() NOT NULL
    )
  `;

  // Idempotent seed for flagship Condomínio Jardim Sul | Morumbí (code 041928)
  const condoId = "condo_jardim_sul_demo";
  await sql`
    INSERT INTO "condos" ("id", "code", "name", "neighborhood", "city", "address")
    VALUES (
      ${condoId},
      '041928',
      'Condomínio Jardim Sul',
      'Morumbí',
      'São Paulo - SP',
      'Av. Giovanni Gronchi, 5819 - Morumbi'
    )
    ON CONFLICT ("code") DO NOTHING
  `;

  await sql`
    INSERT INTO "events" ("id", "condo_id", "title", "description", "location", "event_date", "type")
    VALUES
      (
        'evt_seed_1',
        ${condoId},
        'Sorteio de vagas: 21/01/2026 - Estacionamento -1',
        'Sorteio auditável das vagas cobertas e livres para o biênio 2026–2027 com registro digital em ata.',
        'Estacionamento -1 · Subsolo',
        '21/01/2026 · 19h30',
        'sorteio'
      ),
      (
        'evt_seed_2',
        ${condoId},
        'Balanço financeiro e reformas - Ap. 41 (síndico)',
        'Prestação de contas trimestral, fundo de reserva e votação da revitalização do hall e iluminação LED.',
        'Salão de Festas · Térreo',
        '28/01/2026 · 20h00',
        'assembleia'
      ),
      (
        'evt_seed_3',
        ${condoId},
        'Eleição do síndico - Random do App Republic',
        'Escolha transparente da nova gestão com verificação por unidade e apuração instantânea no Republic.',
        'Votação 100% digital no App Republic',
        '04/02/2026 · 19h00',
        'eleicao'
      )
    ON CONFLICT ("id") DO NOTHING
  `;

  await sql`
    INSERT INTO "notices" ("id", "condo_id", "title", "category", "body", "author_name")
    VALUES
      (
        'not_seed_1',
        ${condoId},
        'Manutenção preventiva do elevador social',
        'Manutenção',
        'Na quinta-feira, das 09h às 11h30, o elevador social da Torre A passará por inspeção técnica programada. O elevador de serviço funcionará normalmente.',
        'Síndico · Ap. 41'
      ),
      (
        'not_seed_2',
        ${condoId},
        'Novo fluxo digital de autorização de visitantes',
        'Segurança',
        'A portaria agora valida códigos gerados pelo Republic em menos de 3 segundos. Cadastre seus convidados diretamente em autorizar pessoas.',
        'Portaria 24h'
      )
    ON CONFLICT ("id") DO NOTHING
  `;

  for (let i = 0; i < CONDO_RULES.length; i++) {
    const r = CONDO_RULES[i];
    await sql`
      INSERT INTO "condo_rules" ("id", "condo_id", "article_tag", "title", "items", "sort_order")
      VALUES (
        ${`rule_seed_${i + 1}`},
        ${condoId},
        ${r.tag},
        ${r.title},
        ${JSON.stringify(r.items)}::jsonb,
        ${i}
      )
      ON CONFLICT ("id") DO NOTHING
    `;
  }

  console.log("[republic-db] Schema verificado e condomínio 041928 pronto no Neon Postgres!");
}

if (require.main === module) {
  ensureSchema()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("[republic-db] Erro ao inicializar schema:", err);
      process.exit(1);
    });
}
