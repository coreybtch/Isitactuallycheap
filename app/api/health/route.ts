import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export const dynamic = "force-dynamic";

export async function GET() {
  const { env } = getCloudflareContext();
  const runtime = env as unknown as Record<string, string | undefined>;
  const url = runtime.NEXT_PUBLIC_SUPABASE_URL;
  const key = runtime.SUPABASE_SERVICE_ROLE_KEY;

  const configured = Boolean(url && key);
  return NextResponse.json({
    status: "ok",
    databaseConfigured: configured,
    mode: configured ? "configured" : "demo",
    timestamp: new Date().toISOString(),
  });
}
