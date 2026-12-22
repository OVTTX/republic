import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/db";

export async function GET() {
  return NextResponse.json({
    databaseConfigured: isDatabaseConfigured(),
  });
}
