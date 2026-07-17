 import type { APIConfig } from "./types";
 
 // ===== 服务端环境变量读取 =====
 // 仅在 Next.js API Route / Server Component 中可用
 export function getServerConfig(): APIConfig {
   const twitterBearerToken = process.env.TWITTER_BEARER_TOKEN || "";
   const twitterAccountIdsRaw = process.env.TWITTER_ACCOUNT_IDS || "";
 
   return {
     twitter: twitterBearerToken
       ? {
           bearerToken: twitterBearerToken,
           accountIds: twitterAccountIdsRaw
             .split(",")
             .map((s) => s.trim())
             .filter(Boolean),
         }
       : undefined,
     instagram: process.env.INSTAGRAM_ACCESS_TOKEN
       ? {
           accessToken: process.env.INSTAGRAM_ACCESS_TOKEN,
           businessIds: (process.env.INSTAGRAM_BUSINESS_IDS || "")
             .split(",")
             .map((s) => s.trim())
             .filter(Boolean),
         }
       : undefined,
     weibo: process.env.WEIBO_APP_KEY && process.env.WEIBO_ACCESS_TOKEN
       ? {
           appKey: process.env.WEIBO_APP_KEY,
           appSecret: process.env.WEIBO_APP_SECRET || "",
           accessToken: process.env.WEIBO_ACCESS_TOKEN,
         }
       : undefined,
     dataSourcePreference: (process.env.DATA_SOURCE_PREFERENCE as "api_first" | "mock_only") || "api_first",
     cacheTTL: parseInt(process.env.API_CACHE_TTL_SECONDS || "300", 10),
   };
 }
 
 // ===== 检查是否有真实 API 可用 =====
 export function hasRealAPIs(config: APIConfig): boolean {
   return !!(config.twitter || config.instagram || config.weibo);
 }
 
 // ===== 获取可用平台列表 =====
 export function getAvailablePlatforms(config: APIConfig): string[] {
   const platforms: string[] = [];
   if (config.twitter) platforms.push("twitter");
   if (config.instagram) platforms.push("instagram");
   if (config.weibo) platforms.push("weibo");
   return platforms;
 }
