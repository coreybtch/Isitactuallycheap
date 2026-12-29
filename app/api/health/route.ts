import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
export async function GET() {
 const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
 return NextResponse.json({status:"ok",databaseConfigured:configured,mode:configured?"configured":"demo",timestamp:new Date().toISOString()});
}
