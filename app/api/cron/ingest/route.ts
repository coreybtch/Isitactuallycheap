import { NextRequest, NextResponse } from "next/server";
/**
 * Secure scheduler endpoint placeholder.
 * Add approved retailer adapters before enabling ingestion.
 * Never scrape a retailer without checking its terms and permissions.
 */
export async function POST(req: NextRequest) {
 const secret = process.env.CRON_SECRET;
 if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
   return NextResponse.json({error:"Unauthorized"},{status:401});
 }
 return NextResponse.json({status:"not_configured",message:"No approved retailer adapters are installed. Configure an authorised feed adapter before running ingestion."},{status:501});
}
