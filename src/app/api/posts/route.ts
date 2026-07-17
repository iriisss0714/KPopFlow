 // ===== /api/posts - 帖文数据 API =====
 // 优先使用真实平台 API，不可用时降级为 Mock 数据
 
 import { NextRequest, NextResponse } from "next/server";
 import { getServerConfig, getAvailablePlatforms } from "@/lib/api/config";
 import { fetchAllFollowedTweets } from "@/lib/api/twitter";
 import { fetchAllFollowedMedia } from "@/lib/api/instagram";
 import { fetchAllFollowedWeibo } from "@/lib/api/weibo";
 import { MOCK_POSTS } from "@/data/mock-data";
 import type { Post } from "@/data/types";
 
 export const dynamic = "force-dynamic";
 export const revalidate = 300; // ISR: 5 分钟
 
 export async function GET(request: NextRequest) {
   const { searchParams } = new URL(request.url);
   const platform = searchParams.get("platform") || "all";
   const idolId = searchParams.get("idolId") || undefined;
   const limit = Math.min(parseInt(searchParams.get("limit") || "20", 10), 50);
 
   const config = getServerConfig();
   const availablePlatforms = getAvailablePlatforms(config);
   const startTime = performance.now();
 
   let allPosts: Post[] = [];
   let usedSource: string[] = [];
 
   // ---- 阶段 1: 尝试真实 API ----
   if (config.dataSourcePreference !== "mock_only" && availablePlatforms.length > 0) {
     const promises: Promise<{ posts: Post[]; source: string }>[] = [];
 
     if (config.twitter && (platform === "all" || platform === "x")) {
       promises.push(fetchAllFollowedTweets(config.twitter));
     }
     if (config.instagram && (platform === "all" || platform === "instagram")) {
       promises.push(fetchAllFollowedMedia(config.instagram));
     }
     if (config.weibo && (platform === "all" || platform === "weibo")) {
       promises.push(fetchAllFollowedWeibo(config.weibo));
     }
 
     const results = await Promise.allSettled(promises);
     for (const result of results) {
       if (result.status === "fulfilled" && result.value.posts.length > 0) {
         allPosts.push(...result.value.posts);
         usedSource.push(result.value.source);
       }
     }
   }
 
   // ---- 阶段 2: 如果没拿到足够数据，用 Mock 数据补充 ----
   if (allPosts.length < 5) {
     const mockSource = [...MOCK_POSTS];
     allPosts = [...allPosts, ...mockSource];
     if (usedSource.length === 0) usedSource.push("mock");
   }
 
   // ---- 过滤 ----
   if (idolId) {
     allPosts = allPosts.filter((p) => p.idolId === idolId);
   }
 
   // 按时间排序
   allPosts.sort(
     (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
   );
 
   const latencyMs = Math.round(performance.now() - startTime);
 
   return NextResponse.json({
     data: allPosts.slice(0, limit),
     source: usedSource.join("+") || "mock",
     platform,
     fetchedAt: new Date().toISOString(),
     latencyMs,
     totalAvailable: allPosts.length,
     hasRealData: usedSource.some((s) => s !== "mock"),
   });
 }
