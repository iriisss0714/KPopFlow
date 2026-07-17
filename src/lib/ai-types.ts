 import type { Post, AISummary, ContentCategory } from "@/data/types";
 
 // ===== 聚类结果 =====
 export interface ClusterResult {
   clusterId: string;
   posts: Post[];
   keywordOverlap: number;
   title: string;
   category: ContentCategory;
 }
 
 // ===== AI 管线输出 =====
 export interface AIPipelineResult {
   clusters: ClusterResult[];
   summaries: AISummary[];
   scoredPosts: Post[];
   pipelineLatencyMs: number;
   processedAt: string;
 }
 
 // ===== LLM 服务接口（预留真实 API 接入点）=====
 export interface LLMService {
   generateSummary(cluster: ClusterResult): Promise<{
     title: string;
     content: string;
     confidence: "high" | "mid" | "low";
   }>;
   generateBackgroundContext(cluster: ClusterResult, allSummaries: AISummary[]): Promise<string | undefined>;
   translateText(text: string, from: string, to: string): Promise<string>;
 }
 
 // ===== 嵌入服务接口（预留真实 embedding 接入点）=====
 export interface EmbeddingService {
   getEmbedding(text: string): Promise<number[]>;
   computeSimilarity(a: number[], b: number[]): number;
   clusterBySimilarity(posts: Post[], threshold: number): Promise<ClusterResult[]>;
 }
