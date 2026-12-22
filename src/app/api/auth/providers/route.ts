import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/db";
import { getSocialProvidersStatus } from "@/lib/auth";

export async function GET() {
  return NextResponse.json({
    databaseConfigured: isDatabaseConfigured(),
    providers: getSocialProvidersStatus(),
  });
}
