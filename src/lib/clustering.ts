 import type { Post } from "@/data/types";
 import type { ClusterResult } from "./ai-types";
 import { classifyPost, extractKeywords, computeKeywordOverlap } from "./classifier";
 import { uid } from "./utils";
 
 interface ClusteringConfig {
   similarityThreshold: number;
   minClusterSize: number;
 }
 
 const DEFAULT_CONFIG: ClusteringConfig = {
   similarityThreshold: 0.3,
   minClusterSize: 2,
 };
 
 // ===== 为帖文生成聚类标题 =====
 function generateClusterTitle(posts: Post[], category: string): string {
   const idol = posts[0]?.idolId.toUpperCase() || "";
   const categoryLabels: Record<string, string> = {
     comeback: "回归",
     official: "官宣",
     variety: "综艺",
     daily: "日常",
     news: "新闻",
     fan: "粉丝互动",
   };
   const label = categoryLabels[category] || "动态";
   const timeStr = new Date(posts[0].timestamp).toLocaleDateString("zh-CN", { month: "short", day: "numeric" });
 
   if (posts.length >= 2) {
     return `${idol} ${label}`;
   }
   return posts[0].content.slice(0, 30) + "...";
 }
 
 // ===== 核心聚类算法 =====
 export function clusterPosts(posts: Post[], config?: Partial<ClusteringConfig>): ClusterResult[] {
   const cfg = { ...DEFAULT_CONFIG, ...config };
   if (posts.length === 0) return [];
 
   // Step 1: 提取所有帖文的关键词
   const keywordMap = new Map<string, string[]>();
   for (const post of posts) {
     const text = `${post.content} ${post.originalContent || ""}`;
     keywordMap.set(post.id, extractKeywords(text));
   }
 
   // Step 2: 基于关键词重叠度构建聚类
   const visited = new Set<string>();
   const clusters: ClusterResult[] = [];
 
   for (const post of posts) {
     if (visited.has(post.id)) continue;
 
     const clusterPosts: Post[] = [post];
     visited.add(post.id);
 
     for (const other of posts) {
       if (visited.has(other.id)) continue;
       if (other.idolId !== post.idolId) continue;
 
       const kwA = keywordMap.get(post.id) || [];
       const kwB = keywordMap.get(other.id) || [];
       const overlap = computeKeywordOverlap(kwA, kwB);
 
       if (overlap >= cfg.similarityThreshold) {
         clusterPosts.push(other);
         visited.add(other.id);
       }
     }
 
     const category = classifyPost(clusterPosts[0]);
     const clusterId = `cl_${uid()}`;
 
     // 给 clusterPosts 设置 clusterId
     for (const p of clusterPosts) {
       p.isClustered = clusterPosts.length >= cfg.minClusterSize;
       p.clusterId = clusterId;
     }
 
     const kwA = keywordMap.get(clusterPosts[0].id) || [];
     const kwB = clusterPosts.length > 1 ? keywordMap.get(clusterPosts[1].id) || [] : kwA;
 
     clusters.push({
       clusterId,
       posts: clusterPosts,
       keywordOverlap: clusterPosts.length >= cfg.minClusterSize ? computeKeywordOverlap(kwA, kwB) : 0,
       title: generateClusterTitle(clusterPosts, category),
       category,
     });
   }
 
   return clusters;
 }
 
 // ===== 按 idol 分组聚类 =====
 export function clusterPostsByActivity(posts: Post[]): Map<string, ClusterResult[]> {
   const byIdol = new Map<string, Post[]>();
   for (const post of posts) {
     const group = byIdol.get(post.idolId) || [];
     group.push(post);
     byIdol.set(post.idolId, group);
   }
 
   const result = new Map<string, ClusterResult[]>();
   for (const [idolId, idolPosts] of byIdol) {
     result.set(idolId, clusterPosts(idolPosts));
   }
   return result;
 }
