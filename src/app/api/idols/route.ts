 // ===== /api/idols - 偶像数据 API =====

 import { NextResponse } from "next/server";
 import { MOCK_IDOLS } from "@/data/mock-data";
 import { getServerConfig } from "@/lib/api/config";
 
 export const dynamic = "force-dynamic";
 
 export async function GET() {
   const config = getServerConfig();
 
   const idols = MOCK_IDOLS.map((idol) => ({
     ...idol,
     hasRealData: !!(
       config.twitter ||
       config.instagram ||
       config.weibo
     ),
   }));
 
   return NextResponse.json({
     data: idols,
     source: "mock+api_config",
     fetchedAt: new Date().toISOString(),
     dataSourceStatus: {
       twitter: config.twitter ? "configured" : "not_configured",
       instagram: config.instagram ? "configured" : "not_configured",
       weibo: config.weibo ? "configured" : "not_configured",
     },
   });
 }
