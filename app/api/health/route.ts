import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export const dynamic = "force-dynamic";

function readBinding(runtime: Record<string, unknown>, expected: string): string | undefined {
  const direct = runtime[expected];
  if (typeof direct === "string" && direct.trim()) return direct.trim();
  const normalizedExpected = expected.replace(/[^a-z0-9]/gi, "").toLowerCase();
  const match = Object.entries(runtime).find(([name, value]) =>
    name.replace(/[^a-z0-9]/gi, "").toLowerCase() === normalizedExpected &&
    typeof value === "string" && value.trim()
  );
  return match?.[1] as string | undefined;
}

export async function GET() {
  const context = getCloudflareContext();
  const runtime = context.env as unknown as Record<string, unknown>;
  const urlBinding = readBinding(runtime, "SUPABASE_URL");
  const keyBinding = readBinding(runtime, "SUPABASE_SERVICE_ROLE_KEY");
  const urlProcess = process.env.SUPABASE_URL;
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
