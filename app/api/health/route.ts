import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export const dynamic = "force-dynamic";

export async function GET() {
  const context = getCloudflareContext();
  const runtime = context.env as unknown as Record<string, string | undefined>;

  const urlBinding = runtime.SUPABASE_URL;
  const urlProcess = process.env.SUPABASE_URL;
  const keyBinding = runtime.SUPABASE_SERVICE_ROLE_KEY;
  const keyProcess = process.env.SUPABASE_SERVICE_ROLE_KEY;

  const url = urlBinding ?? urlProcess;
  const key = keyBinding ?? keyProcess;
  const configured = Boolean(url && key);

  return NextResponse.json({
    status: "ok",
    databaseConfigured: configured,
    mode: configured ? "configured" : "demo",
    diagnostics: {
      urlBindingPresent: Boolean(urlBinding),
      urlProcessEnvPresent: Boolean(urlProcess),
      serviceKeyBindingPresent: Boolean(keyBinding),
      serviceKeyProcessEnvPresent: Boolean(keyProcess),
    },
    timestamp: new Date().toISOString(),
  });
}
