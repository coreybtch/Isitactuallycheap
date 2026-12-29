import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export const dynamic = "force-dynamic";

export async function GET() {
  const context = getCloudflareContext();
  const runtime = context.env as unknown as Record<string, string | undefined>;
  // Cloudflare dashboard variables may be exposed through process.env by
  // the OpenNext Node compatibility layer; bindings are exposed on context.env.
  const url = runtime.SUPABASE_URL ?? process.env.SUPABASE_URL;
  const key = runtime.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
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
