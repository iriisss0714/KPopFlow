 import type { Post, AISummary, DailySummary } from "@/data/types";
 import type { ClusterResult, AIPipelineResult, LLMService } from "./ai-types";
 import { classifyPost } from "./classifier";
 import { clusterPosts } from "./clustering";
 import { scoreAllPosts } from "./priority-scorer";
 import { generateSummariesForAllClusters, MOCK_LLM_SERVICE } from "./summary-generator";
 import { uid } from "./utils";
 
 // ===== AI 管线配置 =====
 export interface AIPipelineConfig {
   clusteringThreshold: number;
   minClusterSize: number;
   llm: LLMService;
 }
 
 const DEFAULT_CONFIG: AIPipelineConfig = {
   clusteringThreshold: 0.3,
   minClusterSize: 2,
   llm: MOCK_LLM_SERVICE,
 };
 
 // ===== 全流程管线 =====
 export async function runAIPipeline(
   posts: Post[],
   config?: Partial<AIPipelineConfig>
 ): Promise<AIPipelineResult> {
   const startTime = performance.now();
   const cfg = { ...DEFAULT_CONFIG, ...config };
 
   // Step 1: 优先级评分
   const scoredPosts = scoreAllPosts(posts);
 
   // Step 2: 内容聚类
   const clusters = clusterPosts(scoredPosts, {
     similarityThreshold: cfg.clusteringThreshold,
     minClusterSize: cfg.minClusterSize,
   });
 
   // Step 3: 摘要生成
   const summaries = await generateSummariesForAllClusters(clusters, cfg.llm);
 
   const latencyMs = Math.round(performance.now() - startTime);
 
   return {
     clusters,
     summaries,
     scoredPosts,
     pipelineLatencyMs: latencyMs,
     processedAt: new Date().toISOString(),
   };
 }
 
 // ===== 生成每日摘要 =====
 export async function generateDailySummary(
   posts: Post[],
   config?: Partial<AIPipelineConfig>
 ): Promise<DailySummary> {
   const result = await runAIPipeline(posts, config);
 
   return {
     date: new Date().toISOString().slice(0, 10),
     summaries: result.summaries,
     totalImportantEvents: result.summaries.filter((s) => s.priorityScore >= 7).length,
     generatedAt: result.processedAt,
   };
 }
 
 // ===== 为特定 idol 生成摘要 =====
 export async function generateIdolSummary(
   idolId: string,
   posts: Post[],
   config?: Partial<AIPipelineConfig>
 ): Promise<AISummary | null> {
   const idolPosts = posts.filter((p) => p.idolId === idolId);
   if (idolPosts.length === 0) return null;
 
   const result = await runAIPipeline(idolPosts, config);
   return result.summaries[0] || null;
 }
 
 // ===== 获取需要推送的高优先级事件 =====
 export function getPushableEvents(summaries: AISummary[], maxPerIdol: number = 3): AISummary[] {
   const highPriority = summaries.filter((s) => s.priorityScore >= 7);
   const perIdol = new Map<string, AISummary[]>();
 
   for (const s of highPriority) {
     const group = perIdol.get(s.idolId) || [];
     if (group.length < maxPerIdol) {
       group.push(s);
       perIdol.set(s.idolId, group);
     }
   }
 
   return Array.from(perIdol.values())
     .flat()
     .sort((a, b) => b.priorityScore - a.priorityScore);
 }
