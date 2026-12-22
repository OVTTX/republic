import {
  boolean,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";

/* ============================================================================
   Better Auth Core Tables
   ============================================================================ */

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

/* ============================================================================
   Republic Multi-Tenant Condo Tables
   ============================================================================ */

export const condos = pgTable("condos", {
  id: text("id").primaryKey(),
  code: varchar("code", { length: 6 }).notNull().unique(),
  name: text("name").notNull(),
  neighborhood: text("neighborhood").notNull(),
  city: text("city").notNull().default("São Paulo - SP"),
  address: text("address"),
  createdByUserId: text("created_by_user_id").references(() => user.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const memberships = pgTable(
  "memberships",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    condoId: text("condo_id")
      .notNull()
      .references(() => condos.id, { onDelete: "cascade" }),
    role: varchar("role", { length: 24 }).notNull().default("resident"), // resident | syndic | doorman
    unit: text("unit").notNull(),
    facialEnabled: boolean("facial_enabled").notNull().default(false),
    facialUpdatedAt: timestamp("facial_updated_at"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("memberships_user_condo_idx").on(table.userId, table.condoId),
  ]
);

export const events = pgTable("events", {
  id: text("id").primaryKey(),
  condoId: text("condo_id")
    .notNull()
    .references(() => condos.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description").notNull(),
  location: text("location").notNull(),
  eventDate: text("event_date").notNull(),
  type: varchar("type", { length: 24 }).notNull().default("assembleia"), // assembleia | sorteio | eleicao
  createdByUserId: text("created_by_user_id").references(() => user.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const eventRsvps = pgTable(
  "event_rsvps",
  {
    id: text("id").primaryKey(),
    eventId: text("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    reminded: boolean("reminded").notNull().default(false),
    attending: boolean("attending").notNull().default(false),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("event_rsvps_event_user_idx").on(table.eventId, table.userId),
  ]
);

export const authorizations = pgTable("authorizations", {
  id: text("id").primaryKey(),
  condoId: text("condo_id")
    .notNull()
    .references(() => condos.id, { onDelete: "cascade" }),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  unit: text("unit").notNull(),
  visitorName: text("visitor_name").notNull(),
  visitorRole: varchar("visitor_role", { length: 32 })
    .notNull()
    .default("Visitante"),
  validLabel: text("valid_label").notNull(),
  pin: varchar("pin", { length: 12 }).notNull(),
  status: varchar("status", { length: 20 }).notNull().default("active"), // active | used | revoked
  checkedInAt: timestamp("checked_in_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const packages = pgTable("packages", {
  id: text("id").primaryKey(),
  condoId: text("condo_id")
    .notNull()
    .references(() => condos.id, { onDelete: "cascade" }),
  recipientUserId: text("recipient_user_id").references(() => user.id, {
    onDelete: "set null",
  }),
  unit: text("unit").notNull(),
  carrier: text("carrier").notNull(),
  description: text("description").notNull(),
  pickupCode: varchar("pickup_code", { length: 16 }).notNull(),
  status: varchar("status", { length: 20 }).notNull().default("waiting"), // waiting | picked_up
  arrivedAt: timestamp("arrived_at").notNull().defaultNow(),
  pickedUpAt: timestamp("picked_up_at"),
});

export const notices = pgTable("notices", {
  id: text("id").primaryKey(),
  condoId: text("condo_id")
    .notNull()
    .references(() => condos.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  category: varchar("category", { length: 32 }).notNull().default("Comunidade"),
  body: text("body").notNull(),
  authorName: text("author_name").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const occurrences = pgTable("occurrences", {
  id: text("id").primaryKey(),
  condoId: text("condo_id")
    .notNull()
    .references(() => condos.id, { onDelete: "cascade" }),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  unit: text("unit").notNull(),
  protocol: varchar("protocol", { length: 20 }).notNull(),
  title: text("title").notNull(),
  category: varchar("category", { length: 32 }).notNull().default("Manutenção"),
  location: text("location").notNull(),
  description: text("description").notNull(),
  status: varchar("status", { length: 24 }).notNull().default("Aberta"), // Aberta | Em análise | Resolvida
  adminNote: text("admin_note"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const inboxMessages = pgTable("inbox_messages", {
  id: text("id").primaryKey(),
  condoId: text("condo_id")
    .notNull()
    .references(() => condos.id, { onDelete: "cascade" }),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  senderName: text("sender_name").notNull(),
  senderRole: varchar("sender_role", { length: 32 }).notNull(),
  recipientLabel: text("recipient_label").notNull(),
  body: text("body").notNull(),
  unreadByResident: boolean("unread_by_resident").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const condoRules = pgTable("condo_rules", {
  id: text("id").primaryKey(),
  condoId: text("condo_id")
    .notNull()
    .references(() => condos.id, { onDelete: "cascade" }),
  articleTag: varchar("article_tag", { length: 24 }).notNull(),
  title: text("title").notNull(),
  items: jsonb("items").$type<string[]>().notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
