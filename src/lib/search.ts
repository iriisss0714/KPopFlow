 import type { Post } from "@/data/types";
 import type { Idol, AISummary } from "@/data/types";
 import { MOCK_IDOLS, MOCK_SUMMARIES, MOCK_POSTS } from "@/data/mock-data";
 
 // ===== 搜索结果类型 =====
 export interface SearchResults {
   idols: (Idol & { matchField: string })[];
   summaries: (AISummary & { matchField: string })[];
   posts: (Post & { matchField: string })[];
   query: string;
   totalResults: number;
 }
 
 // ===== 热搜话题 =====
 export interface HotTopic {
   rank: number;
   label: string;
   heat: string;
   sourceCount: number;
 }
 
 // ===== 计算热搜话题（从现有数据中聚合）=====
 export function getHotTopics(): HotTopic[] {
   const topicHeat = new Map<string, { count: number; sources: Set<string> }>();
 
   for (const s of MOCK_SUMMARIES) {
     const key = `${s.idolName} ${s.title}`;
     const existing = topicHeat.get(key) || { count: 0, sources: new Set<string>() };
     existing.count += s.relatedPostCount;
     for (const pid of s.postIds) {
       const post = MOCK_POSTS.find((p) => p.id === pid);
       if (post) existing.sources.add(post.sourceAccount);
     }
     topicHeat.set(key, existing);
   }
 
   return Array.from(topicHeat.entries())
     .map(([label, data]) => ({
       rank: 0,
       label,
       heat: data.count >= 3 ? `${(data.count * 0.8).toFixed(1)}万` : `${data.count * 8000}`,
       sourceCount: data.sources.size,
     }))
     .sort((a, b) => {
       const aNum = parseInt(a.heat.replace(/[万,]/g, ""));
       const bNum = parseInt(b.heat.replace(/[万,]/g, ""));
       return bNum - aNum;
     })
     .map((item, i) => ({ ...item, rank: i + 1 }));
 }
 
 // ===== 核心搜索函数 =====
 export function search(query: string): SearchResults {
   const q = query.trim().toLowerCase();
   if (!q) return { idols: [], summaries: [], posts: [], query, totalResults: 0 };
 
   // 搜索偶像
   const idols = MOCK_IDOLS
     .filter(
       (idol) =>
         idol.name.toLowerCase().includes(q) ||
         (idol.koreanName || "").toLowerCase().includes(q) ||
         (idol.fandomName || "").toLowerCase().includes(q)
     )
     .map((idol) => ({
       ...idol,
       matchField: idol.name.toLowerCase().includes(q)
         ? "name"
         : idol.koreanName?.toLowerCase().includes(q)
           ? "koreanName"
           : "fandomName",
     }));
 
   // 搜索摘要
   const summaries = MOCK_SUMMARIES
     .filter(
       (s) =>
         s.title.toLowerCase().includes(q) ||
         s.content.toLowerCase().includes(q) ||
         s.idolName.toLowerCase().includes(q)
     )
     .map((s) => ({ ...s, matchField: s.title.toLowerCase().includes(q) ? "title" : "content" }));
 
   // 搜索帖文
   const posts = MOCK_POSTS
     .filter(
       (p) =>
         p.content.toLowerCase().includes(q) ||
         p.sourceAccount.toLowerCase().includes(q) ||
         (p.originalContent || "").toLowerCase().includes(q)
     )
     .map((p) => ({
       ...p,
       matchField: p.sourceAccount.toLowerCase().includes(q) ? "source" : "content",
     }));
 
   return {
     idols,
     summaries,
     posts,
     query,
     totalResults: idols.length + summaries.length + posts.length,
   };
 }
