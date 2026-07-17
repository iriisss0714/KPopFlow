 import type { Post } from "@/data/types";
 import type { PriorityLabel } from "@/data/types";
 import { PRIORITY_THRESHOLD } from "@/data/types";
 import { classifyPost, isOfficialSource, extractTimeEntities, estimateDiscussionHeat } from "./classifier";
 
 // ===== 内容类型基准分 =====
 const CONTENT_TYPE_BASE_SCORE: Record<string, number> = {
   comeback: 9,
   official: 7,
   variety: 5,
   daily: 2,
   news: 6,
   fan: 1,
   other: 1,
 };
 
 // ===== 优先级评分上下文 =====
 export interface ScoringContext {
   allPosts: Post[];
   heatWindowMinutes: number;
 }
 
 const DEFAULT_CONTEXT: ScoringContext = {
   allPosts: [],
   heatWindowMinutes: 120,
 };
 
 // ===== 单条帖文评分 =====
 export function scorePost(post: Post, context?: Partial<ScoringContext>): number {
   const ctx = { ...DEFAULT_CONTEXT, ...context };
   let score = 0;
 
   // 1. 内容类型基准分
   const category = classifyPost(post);
   score += CONTENT_TYPE_BASE_SCORE[category] || 1;
 
   // 2. 来源权威性加分
   if (isOfficialSource(post)) {
     score += 2;
   }
 
   // 3. 时间实体加分（包含日程信息 = 重要事件）
   const timeEntities = extractTimeEntities(post);
   if (timeEntities.length > 0) {
     score += Math.min(timeEntities.length, 2); // 最多加 2 分
   }
 
   // 4. 讨论热度加分（基于同 idol 的同时间段帖文数量）
   if (ctx.allPosts.length > 0) {
     const windowStart = new Date(Date.now() - ctx.heatWindowMinutes * 60000).toISOString();
     const recentPosts = ctx.allPosts.filter(
       (p) => p.idolId === post.idolId && p.timestamp >= windowStart && p.id !== post.id
     );
     if (recentPosts.length >= 5) score += 1;
     if (recentPosts.length >= 15) score += 1;
   }
 
   // 5. 图片加分（含图片的帖子通常互动更高）
   if (post.images && post.images.length > 0) {
     score += 0.5;
   }
 
   // 6. 语言多样性加分（多语言覆盖 = 更大影响力）
   if (post.originalContent) {
     score += 0.5;
   }
 
   return Math.round(score * 10) / 10; // 保留一位小数
 }
 
 // ===== 批量评分并更新帖文 =====
 export function scoreAllPosts(posts: Post[], context?: Partial<ScoringContext>): Post[] {
   const ctx = { ...DEFAULT_CONTEXT, ...context, allPosts: posts };
   return posts.map((post) => {
     const score = scorePost(post, ctx);
     const label = getPriorityLabel(score);
     return { ...post, priorityScore: score, priorityLabel: label };
   });
 }
 
 // ===== 分数 → 标签映射 =====
 export function getPriorityLabel(score: number): PriorityLabel {
   if (score >= PRIORITY_THRESHOLD.high) return "high";
   if (score >= PRIORITY_THRESHOLD.medium) return "medium";
   return "normal";
 }
 
 // ===== 获取各维度的评分分解（用于 UI 展示或调试）=====
 export function getScoreBreakdown(post: Post, context?: Partial<ScoringContext>): {
   category: string;
   categoryScore: number;
   officialBonus: number;
   timeEntityBonus: number;
   heatBonus: number;
   imageBonus: number;
   translationBonus: number;
   total: number;
 } {
   const ctx = { ...DEFAULT_CONTEXT, ...context };
   const category = classifyPost(post);
   const categoryScore = CONTENT_TYPE_BASE_SCORE[category] || 1;
   const officialBonus = isOfficialSource(post) ? 2 : 0;
   const timeEntities = extractTimeEntities(post);
   const timeEntityBonus = Math.min(timeEntities.length, 2);
   const imageBonus = post.images && post.images.length > 0 ? 0.5 : 0;
   const translationBonus = post.originalContent ? 0.5 : 0;
 
   let heatBonus = 0;
   if (ctx.allPosts.length > 0) {
     const windowStart = new Date(Date.now() - ctx.heatWindowMinutes * 60000).toISOString();
     const recentPosts = ctx.allPosts.filter(
       (p) => p.idolId === post.idolId && p.timestamp >= windowStart && p.id !== post.id
     );
     if (recentPosts.length >= 5) heatBonus += 1;
     if (recentPosts.length >= 15) heatBonus += 1;
   }
 
   const total = Math.round((categoryScore + officialBonus + timeEntityBonus + heatBonus + imageBonus + translationBonus) * 10) / 10;
 
   return { category, categoryScore, officialBonus, timeEntityBonus, heatBonus, imageBonus, translationBonus, total };
 }
