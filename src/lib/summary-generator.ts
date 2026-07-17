 import type { Post, AISummary, ContentCategory } from "@/data/types";
 import type { ClusterResult, LLMService } from "./ai-types";
 import { classifyPost, isOfficialSource, extractTimeEntities } from "./classifier";
 import { uid } from "./utils";
 
 // ===== 摘要模板 =====
 const SUMMARY_TEMPLATES: Record<ContentCategory, string> = {
   comeback: "{idolName} 发布了回归相关动态",
   official: "{idolName} 发布了官方公告",
   variety: "{idolName} 综艺相关动态",
   daily: "{idolName} 日常更新",
   news: "{idolName} 相关新闻报道",
   fan: "{idolName} 粉丝互动",
   other: "{idolName} 新动态",
 };
 
 // ===== Mock LLM 服务（可替换为真实 API 调用）=====
 export const MOCK_LLM_SERVICE: LLMService = {
   async generateSummary(cluster: ClusterResult) {
     const posts = cluster.posts;
     const primary = posts[0];
     const idolName = primary.idolId.toUpperCase();
     const category = classifyPost(primary);
     const official = isOfficialSource(primary) ? "官方" : "";
 
     // 提取关键信息
     const timeEntities = extractTimeEntities(primary);
     const timeStr = timeEntities.length > 0 ? `，${timeEntities[0]}` : "";
 
     // 构造摘要内容
     let content = "";
     if (category === "comeback") {
       content = `${idolName}${official}发布回归动态${timeStr}。`;
       if (posts.length > 1) {
         content += `该事件已有多条相关帖文。`;
       }
     } else if (category === "variety") {
       content = `${idolName}${official}发布综艺相关内容${timeStr}。`;
     } else if (category === "daily") {
       content = `${idolName}${official}更新了日常动态${timeStr}。`;
     } else {
       content = `${idolName}${official}发布了新动态${timeStr}。`;
     }
 
     // 如果有图片
     const imagePosts = posts.filter((p) => p.images && p.images.length > 0);
     if (imagePosts.length > 0) {
       const totalImages = imagePosts.reduce((sum, p) => sum + (p.images?.length || 0), 0);
       content += `包含 ${totalImages} 张图片。`;
     }
 
     // 如果有非中文内容
     const nonZhPosts = posts.filter((p) => p.language !== "zh" && p.content !== p.originalContent);
     if (nonZhPosts.length > 0) {
       content += `内容包含多语言，已自动生成中文摘要。`;
     }
 
     // 标题
     const title = cluster.title || `${idolName} ${category === "comeback" ? "回归" : category === "variety" ? "综艺" : category === "daily" ? "日常" : "动态"}`;
 
     // 置信度
     let confidence: "high" | "mid" | "low" = "high";
     if (posts.length === 1) confidence = "mid";
     if (category === "fan" && posts.length < 3) confidence = "low";
 
     return { title, content, confidence };
   },
 
   async generateBackgroundContext(cluster: ClusterResult, allSummaries: AISummary[]) {
     const idolId = cluster.posts[0].idolId;
     const pastSummaries = allSummaries.filter((s) => s.idolId === idolId);
     if (pastSummaries.length === 0) return undefined;
 
     const lastSummary = pastSummaries[0];
     return `此前 ${lastSummary.idolName} 有相关动态：${lastSummary.title}。`;
   },
 
   async translateText(text: string, from: string, to: string) {
     return `[${from}→${to} 翻译] ${text}`;
   },
 };
 
 // ===== 生成 AI 摘要（使用 Mock LLM）=====
 export async function generateSummaryForCluster(
   cluster: ClusterResult,
   existingSummaries: AISummary[] = [],
   llm?: LLMService
 ): Promise<AISummary> {
   const service = llm || MOCK_LLM_SERVICE;
   const primary = cluster.posts[0];
   const idolName = primary.idolId.toUpperCase();
 
   // Step 1: Call LLM (or mock)
   const { title, content, confidence } = await service.generateSummary(cluster);
 
   // Step 2: Generate background context
   const backgroundContext = await service.generateBackgroundContext(cluster, existingSummaries);
 
   // Step 3: Score the event
   const baseScore = classifyPost(primary) === "comeback" ? 9 : classifyPost(primary) === "variety" ? 8 : 6;
   const priorityScore = Math.min(baseScore + (cluster.posts.length > 1 ? 1 : 0) + (isOfficialSource(primary) ? 1 : 0), 10);
 
   return {
     id: `sum_${uid()}`,
     title,
     content,
     backgroundContext,
     confidence,
     relatedPostCount: cluster.posts.length,
     postIds: cluster.posts.map((p) => p.id),
     category: cluster.category,
     idolId: primary.idolId,
     idolName,
     timestamp: primary.timestamp,
     priorityScore,
   };
 }
 
 // ===== 批量生成摘要 =====
 export async function generateSummariesForAllClusters(
   clusters: ClusterResult[],
   llm?: LLMService
 ): Promise<AISummary[]> {
   const summaries: AISummary[] = [];
   for (const cluster of clusters) {
     const summary = await generateSummaryForCluster(cluster, summaries, llm);
     summaries.push(summary);
   }
   return summaries.sort((a, b) => b.priorityScore - a.priorityScore);
 }
