 // ===== 微博开放平台 API 客户端 =====
 // 官方文档: https://open.weibo.com/wiki/%E5%BE%AE%E5%8D%9AAPI
 
 import type { Post } from "@/data/types";
 import type { WeiboConfig } from "./types";
 import { PlatformAPIError } from "./types";
 
 interface WeiboAPIStatus {
   id: string;
   text: string;
   created_at: string;
   user: { screen_name: string; id: number };
   pic_ids: string[];
   original_pic?: string;
   bmiddle_pic?: string;
 }
 
 // ===== 获取用户最新微博 =====
 export async function getUserTimeline(
   accessToken: string,
   userId: number,
   count: number = 10
 ): Promise<WeiboAPIStatus[]> {
   const url = new URL("https://api.weibo.com/2/statuses/user_timeline.json");
   url.searchParams.set("access_token", accessToken);
   url.searchParams.set("uid", String(userId));
   url.searchParams.set("count", String(count));
 
   const res = await fetch(url.toString());
 
   if (!res.ok) {
     throw new PlatformAPIError(
       "weibo",
       res.status,
       `Weibo API error: ${await res.text().catch(() => "unknown")}`
     );
   }
 
   const data = await res.json() as { statuses: WeiboAPIStatus[] };
   return data.statuses || [];
 }
 
 // ===== 搜索微博 =====
 export async function searchWeibo(
   accessToken: string,
   query: string,
   count: number = 20
 ): Promise<WeiboAPIStatus[]> {
   const url = new URL("https://api.weibo.com/2/search/statuses.json");
   url.searchParams.set("access_token", accessToken);
   url.searchParams.set("q", query);
   url.searchParams.set("count", String(count));
 
   const res = await fetch(url.toString());
 
   if (!res.ok) {
     throw new PlatformAPIError(
       "weibo",
       res.status,
       `Weibo API error: ${await res.text().catch(() => "unknown")}`
     );
   }
 
   const data = await res.json() as { statuses: WeiboAPIStatus[] };
   return data.statuses || [];
 }
 
 // ===== 将微博转换为 Post 格式 =====
 export function transformWeiboToPost(
   status: WeiboAPIStatus,
   idolId: string
 ): Post {
   return {
     id: `wb_${status.id}`,
     platform: "weibo",
     sourceAccount: status.user.screen_name,
     content: status.text,
     language: "zh",
     images: status.original_pic ? [status.original_pic] : undefined,
     timestamp: new Date(status.created_at).toISOString(),
     url: `https://weibo.com/${status.user.id}/${status.id}`,
     priorityScore: 0,
     priorityLabel: "normal",
     isClustered: false,
     idolId,
   };
 }
 
 // ===== 从配置批量获取 =====
 export async function fetchAllFollowedWeibo(
   config: WeiboConfig
 ): Promise<{ posts: Post[]; source: string }> {
   if (!config.accessToken) {
     return { posts: [], source: "weibo" };
   }
 
   // 注意：微博需要用户 ID，这里作为 stub 返回空
   // 实际使用时需要调用 lookup 接口或从配置中读取
   console.warn("[Weibo] fetchAllFollowedWeibo requires user IDs - stub returning empty");
   return { posts: [], source: "weibo" };
 }
