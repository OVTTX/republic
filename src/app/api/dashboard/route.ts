import { and, asc, desc, eq, or } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import {
  authorizations,
  condoRules,
  eventRsvps,
  events,
  inboxMessages,
  notices,
  occurrences,
  packages,
} from "@/db/schema";
import { requireActiveCondoContext } from "@/lib/condo-server";

export async function GET() {
  const ctx = await requireActiveCondoContext();
  if ("error" in ctx) return ctx.error;

  const db = getDb();
  const condoId = ctx.condo.id;
  const userId = ctx.user.id;

  const [
    condoEvents,
    userRsvps,
    userAuthorizations,
    condoPackages,
    condoNotices,
    userOccurrences,
    userInbox,
    rules,
  ] = await Promise.all([
    db
      .select()
      .from(events)
      .where(eq(events.condoId, condoId))
      .orderBy(desc(events.createdAt)),
    db.select().from(eventRsvps).where(eq(eventRsvps.userId, userId)),
    db
      .select()
      .from(authorizations)
      .where(
        and(
          eq(authorizations.condoId, condoId),
          eq(authorizations.userId, userId)
        )
      )
      .orderBy(desc(authorizations.createdAt)),
    db
      .select()
      .from(packages)
      .where(
        and(
          eq(packages.condoId, condoId),
          or(
            eq(packages.recipientUserId, userId),
            eq(packages.unit, ctx.membership.unit)
          )
        )
      )
      .orderBy(desc(packages.arrivedAt)),
    db
      .select()
      .from(notices)
      .where(eq(notices.condoId, condoId))
      .orderBy(desc(notices.createdAt)),
    db
      .select()
      .from(occurrences)
      .where(
        and(eq(occurrences.condoId, condoId), eq(occurrences.userId, userId))
      )
      .orderBy(desc(occurrences.createdAt)),
    db
      .select()
      .from(inboxMessages)
      .where(
        and(eq(inboxMessages.condoId, condoId), eq(inboxMessages.userId, userId))
      )
      .orderBy(desc(inboxMessages.createdAt)),
    db
      .select()
      .from(condoRules)
      .where(eq(condoRules.condoId, condoId))
      .orderBy(asc(condoRules.sortOrder)),
  ]);

  const rsvpMap = new Map(userRsvps.map((r) => [r.eventId, r]));

  return NextResponse.json({
    user: {
      id: ctx.user.id,
      name: ctx.user.name,
      email: ctx.user.email,
    },
    condo: ctx.condo,
    membership: ctx.membership,
    allMemberships: ctx.allMemberships.map((m) => ({
      id: m.membership.id,
      role: m.membership.role,
      unit: m.membership.unit,
      isActive: m.membership.isActive,
      condo: m.condo,
    })),
    events: condoEvents.map((ev) => {
      const rsvp = rsvpMap.get(ev.id);
      return {
        ...ev,
        reminded: rsvp?.reminded ?? false,
        attending: rsvp?.attending ?? false,
      };
    }),
    authorizations: userAuthorizations,
    packages: condoPackages,
    notices: condoNotices,
    occurrences: userOccurrences,
    inbox: userInbox,
    rules,
  });
}
