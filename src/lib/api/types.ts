 // ===== API 配置 =====
 export interface TwitterConfig {
   bearerToken: string;
   accountIds: string[];
 }
 
 export interface InstagramConfig {
   accessToken: string;
   businessIds: string[];
 }
 
 export interface WeiboConfig {
   appKey: string;
   appSecret: string;
   accessToken: string;
 }
 
 export interface APIConfig {
   twitter?: TwitterConfig;
   instagram?: InstagramConfig;
   weibo?: WeiboConfig;
   dataSourcePreference: "api_first" | "mock_only";
   cacheTTL: number;
 }
 
 // ===== API 响应 =====
 export interface APIResult<T> {
   data: T[];
   source: "twitter" | "instagram" | "weibo" | "mock" | "combined";
   platform: string;
   fetchedAt: string;
   pagination?: {
     hasMore: boolean;
     nextCursor?: string;
   };
 }
 
 // ===== 平台错误 =====
 export class PlatformAPIError extends Error {
   constructor(
     public platform: string,
     public statusCode: number,
     message: string
   ) {
     super(`[${platform}] ${message}`);
     this.name = "PlatformAPIError";
   }
 }
