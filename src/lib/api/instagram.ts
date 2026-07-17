 // ===== Instagram Graph API 客户端 =====
 // 官方文档: https://developers.facebook.com/docs/instagram-api
 
 import type { Post } from "@/data/types";
 import type { InstagramConfig } from "./types";
 import { PlatformAPIError } from "./types";
 
 interface InstagramAPIMedia {
   id: string;
   caption?: string;
   media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
   media_url?: string;
   thumbnail_url?: string;
   permalink: string;
   timestamp: string;
   children?: { data: { id: string }[] };
 }
 
 // ===== 获取用户最新 Media =====
 export async function getUserMedia(
   businessId: string,
   accessToken: string,
   limit: number = 10
 ): Promise<InstagramAPIMedia[]> {
   const url = new URL(`https://graph.facebook.com/v21.0/${businessId}/media`);
   url.searchParams.set("access_token", accessToken);
   url.searchParams.set("fields", "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,children");
   url.searchParams.set("limit", String(limit));
 
   const res = await fetch(url.toString());
 
   if (!res.ok) {
     throw new PlatformAPIError(
       "instagram",
       res.status,
       `Graph API error: ${await res.text().catch(() => "unknown")}`
     );
   }
 
   const data = await res.json() as { data: InstagramAPIMedia[] };
   return data.data || [];
 }
 
 // ===== 将 Instagram Media 转换为 Post 格式 =====
 export function transformMediaToPost(
   media: InstagramAPIMedia,
   sourceAccount: string,
   idolId: string
 ): Post | null {
   if (media.media_type === "VIDEO") return null;
 
   return {
     id: `ig_${media.id}`,
     platform: "instagram",
     sourceAccount,
     content: media.caption || "",
     language: "en",
     images: media.media_url ? [media.media_url] : undefined,
     timestamp: media.timestamp,
     url: media.permalink,
     priorityScore: 0,
     priorityLabel: "normal",
     isClustered: false,
     idolId,
   };
 }
 
 // ===== 从配置批量获取 =====
 export async function fetchAllFollowedMedia(
   config: InstagramConfig
 ): Promise<{ posts: Post[]; source: string }> {
   if (!config.accessToken || config.businessIds.length === 0) {
     return { posts: [], source: "instagram" };
   }
 
   const allPosts: Post[] = [];
 
   for (const businessId of config.businessIds) {
     try {
       const mediaList = await getUserMedia(businessId, config.accessToken, 5);
       const posts = mediaList
         .map((m) => transformMediaToPost(m, `ig_${businessId}`, businessId))
         .filter((p): p is Post => !!p);
       allPosts.push(...posts);
     } catch (err) {
       console.warn(`[Instagram] Failed to fetch media for user ${businessId}:`, err);
     }
   }
 
   return { posts: allPosts, source: "instagram" };
 }
