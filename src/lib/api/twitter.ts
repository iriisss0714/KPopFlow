 // ===== X (Twitter) API v2 客户端 =====
 // 官方文档: https://developer.twitter.com/en/docs/twitter-api
 
 import type { Post } from "@/data/types";
 import type { TwitterConfig } from "./types";
 import { PlatformAPIError } from "./types";
 
 interface TwitterAPIUser {
   id: string;
   name: string;
   username: string;
 }
 
 interface TwitterAPITweet {
   id: string;
   text: string;
   created_at: string;
   author_id: string;
   attachments?: { media_keys: string[] };
   lang: string;
   public_metrics?: { retweet_count: number; like_count: number };
 }
 
 interface TwitterAPIMedia {
   media_key: string;
   type: "photo" | "video" | "animated_gif";
   url?: string;
   preview_image_url?: string;
 }
 
 // ===== 基础 API 调用 =====
 async function twitterFetch<T>(
   endpoint: string,
   bearerToken: string,
   params: Record<string, string> = {}
 ): Promise<T> {
   const url = new URL(`https://api.twitter.com/2/${endpoint}`);
   for (const [key, value] of Object.entries(params)) {
     url.searchParams.set(key, value);
   }
 
   const res = await fetch(url.toString(), {
     headers: { Authorization: `Bearer ${bearerToken}` },
   });
 
   if (!res.ok) {
     throw new PlatformAPIError(
       "twitter",
       res.status,
       `API error: ${await res.text().catch(() => "unknown")}`
     );
   }
 
   return res.json() as Promise<T>;
 }
 
 // ===== 通过 username 查询用户 ID =====
 export async function lookupUser(
   username: string,
   bearerToken: string
 ): Promise<TwitterAPIUser> {
   const data = await twitterFetch<{ data: TwitterAPIUser }>(
     `users/by/username/${username}`,
     bearerToken
   );
   return data.data;
 }
 
 // ===== 获取用户最新推文 =====
 export async function getUserTweets(
   userId: string,
   bearerToken: string,
   maxResults: number = 10
 ): Promise<{ tweets: TwitterAPITweet[]; media: TwitterAPIMedia[] }> {
   const result = await twitterFetch<{
     data?: TwitterAPITweet[];
     includes?: { media?: TwitterAPIMedia[] };
     meta: { result_count: number };
   }>(`users/${userId}/tweets`, bearerToken, {
     max_results: String(maxResults),
     "tweet.fields": "created_at,lang,public_metrics,attachments",
     "media.fields": "type,url,preview_image_url",
     expansions: "attachments.media_keys",
   });
 
   return {
     tweets: result.data || [],
     media: result.includes?.media || [],
   };
 }
 
 // ===== 搜索推文 =====
 export async function searchTweets(
   query: string,
   bearerToken: string,
   maxResults: number = 20
 ): Promise<{ tweets: TwitterAPITweet[]; media: TwitterAPIMedia[] }> {
   const result = await twitterFetch<{
     data?: TwitterAPITweet[];
     includes?: { media?: TwitterAPIMedia[] };
     meta: { result_count: number };
   }>("tweets/search/recent", bearerToken, {
     query,
     max_results: String(Math.min(maxResults, 100)),
     "tweet.fields": "created_at,lang,public_metrics,attachments",
     "media.fields": "type,url,preview_image_url",
     expansions: "attachments.media_keys",
   });
 
   return {
     tweets: result.data || [],
     media: result.includes?.media || [],
   };
 }
 
 // ===== 将推文转换为 Post 格式 =====
 export function transformTweetToPost(
   tweet: TwitterAPITweet,
   media: TwitterAPIMedia[],
   sourceAccount: string,
   idolId: string
 ): Post {
   const tweetMedia = tweet.attachments?.media_keys
     ?.map((key) => media.find((m) => m.media_key === key))
     .filter((m): m is TwitterAPIMedia => !!m);
 
   const images = tweetMedia
     ?.filter((m) => m.type === "photo")
     .map((m) => m.url || m.preview_image_url || "")
     .filter(Boolean);
 
   const languageMap: Record<string, "ko" | "en" | "zh" | "ja"> = {
     ko: "ko", en: "en", zh: "zh", ja: "ja",
     "zh-cn": "zh", "zh-tw": "zh",
   };
 
   return {
     id: `x_${tweet.id}`,
     platform: "x",
     sourceAccount,
     content: tweet.text,
     language: languageMap[tweet.lang] || "en",
     images: images && images.length > 0 ? images : undefined,
     timestamp: tweet.created_at,
     url: `https://x.com/${sourceAccount}/status/${tweet.id}`,
     priorityScore: 0,
     priorityLabel: "normal",
     isClustered: false,
     idolId,
   };
 }
 
 // ===== 从配置的账号批量获取推文 =====
 export async function fetchAllFollowedTweets(
   config: TwitterConfig
 ): Promise<{ posts: Post[]; source: string }> {
   if (!config.bearerToken || config.accountIds.length === 0) {
     return { posts: [], source: "twitter" };
   }
 
   const allPosts: Post[] = [];
 
   for (const userId of config.accountIds) {
     try {
       const { tweets, media } = await getUserTweets(userId, config.bearerToken, 5);
       const accountName = `x_account_${userId}`;
 
       const posts = tweets.map((t) =>
         transformTweetToPost(t, media, accountName, userId)
       );
       allPosts.push(...posts);
     } catch (err) {
       console.warn(`[Twitter] Failed to fetch tweets for user ${userId}:`, err);
     }
 
     // Rate limiting: 每次请求间隔 200ms
     await new Promise((r) => setTimeout(r, 200));
   }
 
   return { posts: allPosts, source: "twitter" };
 }
