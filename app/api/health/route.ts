import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const configured = Boolean(url && key);

  return NextResponse.json({
    status: "ok",
    databaseConfigured: configured,
    mode: configured ? "configured" : "demo",
    urlConfigured: Boolean(url),
    serviceKeyConfigured: Boolean(key),
    timestamp: new Date().toISOString(),
  });
}
