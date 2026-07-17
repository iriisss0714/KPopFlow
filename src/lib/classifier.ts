 import type { Post, ContentCategory } from "@/data/types";
 
 // ===== 关键词库（中/英/韩三语覆盖）=====
 const CATEGORY_KEYWORDS: Record<ContentCategory, string[][]> = {
   comeback: [
     ["comeback", "컴백", "回归", "回归预告"],
     ["new album", "新专辑", "new single", "새 앨범", "싱글", "发行"],
     ["teaser", "预告", "티저", "preview", "pre-order", "선주문", "预售"],
     ["release", "발매", "发布", "dropping", "MV", "m/v"],
   ],
   official: [
     ["announcement", "公告", "공지", "statement", "声明", "입장"],
     ["notice", "通知", "안내", "important", "중요"],
   ],
   variety: [
     ["variety", "综艺", "예능", "show", "쇼", "节目"],
     ["guest", "出演", "출연", "featured", "feat.", "嘉宾"],
     ["episode", "ep.", "회차", "放送", "首播", "premiere", "broadcast"],
   ],
   daily: [
     ["selfie", "自拍", "셀카", "photo", "照片", "사진"],
     ["daily", "日常", "behind", "비하인드", "幕后", "rehearsal", "练习", "practice"],
     ["today", "今天", "오늘", "update", "更新"],
   ],
   news: [
     ["news", "报道", "뉴스", "rumor", "传闻", "루머", "report", "보도"],
     ["analyst", "预测", "예측", "industry", "业界", "업계"],
   ],
   fan: [
     ["fan", "粉丝", "팬", "love you", "사랑해", "thank", "감사", "谢谢"],
     ["army", "dive", "my", "fearnot", "bunnies", "engene", "midzy", "once"],
     ["support", "支持", "응원", "vote", "投票", "stream", "刷榜"],
   ],
   other: [],
 };
 
 // ===== 官方账号识别规则 =====
 const OFFICIAL_ACCOUNT_PATTERNS = [
   /official/i,
   /공식/i,
   /^(bighit|starship|sm|jyp|yg|pledis|cube|hybe)/i,
   /(entertainment|ent\.)$/i,
 ];
 
 // ===== 时间实体提取规则 =====
 const DATE_PATTERNS = [
   /\d{1,2}\/\d{1,2}(\/\d{2,4})?/g,               // 8/15 or 8/15/2026
   /\d{4}[-年]\d{1,2}[-月]\d{1,2}[日]?/g,             // 2026-08-15 or 2026年8月15日
   /(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}/gi,
   /(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2}/gi,
   /(today|tonight|yesterday|tomorrow|오늘|내일|어제|今天|明天|昨晚|今晚)/gi,
   /\d{1,2}:\d{2}\s*(AM|PM|KST|EST|PST)?/gi,        // 8:00 PM KST
 ];
 
 // ===== 核心分类函数 =====
 export function classifyPost(post: Post): ContentCategory {
   const combined = `${post.content} ${post.sourceAccount} ${post.content}`.toLowerCase();
   const scores: Record<ContentCategory, number> = {
     comeback: 0, official: 0, variety: 0, daily: 0, news: 0, fan: 0, other: 0,
   };
 
   for (const [category, keywordGroups] of Object.entries(CATEGORY_KEYWORDS)) {
     if (category === "other") continue;
     for (const group of keywordGroups) {
       const matchCount = group.filter((kw) => combined.includes(kw.toLowerCase())).length;
       if (matchCount > 0) {
         scores[category as ContentCategory] += matchCount * 10;
       }
     }
   }
 
   // 负向规则：粉丝站的内容即使包含 comeback 关键词也优先分类为 fan
   const isFanAccount = /(\.com|charts|news|updates|fansite|翻译|中字|搬运|吧|站)/.test(post.sourceAccount.toLowerCase());
   if (isFanAccount) {
     scores.fan += 5;
   }
 
   const best = (Object.entries(scores) as [ContentCategory, number][]).sort((a, b) => b[1] - a[1])[0];
   return best[1] > 0 ? best[0] : "other";
 }
 
 // ===== 是否为官方账号 =====
 export function isOfficialSource(post: Post): boolean {
   return OFFICIAL_ACCOUNT_PATTERNS.some((p) => p.test(post.sourceAccount));
 }
 
 // ===== 提取时间实体 =====
 export function extractTimeEntities(post: Post): string[] {
   const entities: string[] = [];
   const text = `${post.content} ${post.originalContent || ""}`;
   for (const pattern of DATE_PATTERNS) {
     const matches = text.match(pattern);
     if (matches) entities.push(...matches);
   }
   return [...new Set(entities)];
 }
 
 // ===== 提取关键词（用于聚类）=====
 export function extractKeywords(text: string, maxWords: number = 15): string[] {
   const cleaned = text
     .toLowerCase()
     .replace(/[^\w\s\u4e00-\u9fff\uac00-\ud7af]/g, " ")
     .replace(/\s+/g, " ")
     .trim();
 
   const stopWords = new Set([
     "the", "a", "an", "is", "are", "was", "were", "will", "be", "to", "of", "in",
     "for", "on", "at", "by", "with", "from", "and", "or", "but", "not", "this",
     "that", "it", "its", "we", "they", "he", "she", "has", "have", "been",
     "的", "了", "在", "是", "我", "有", "和", "就", "不", "人", "都", "一",
     "一个", "上", "也", "很", "到", "说", "要", "去", "你", "会", "着", "没有",
     "看", "好", "自己", "这", "他", "她", "它", "们",
     "에", "는", "은", "이", "가", "을", "를", "의", "와", "과", "도", "에서",
   ]);
 
   const words = cleaned.split(/\s+/);
   const filtered = words
     .filter((w) => w.length > 1 && !stopWords.has(w))
     .slice(0, maxWords);
 
   return [...new Set(filtered)];
 }
 
 // ===== 计算关键词重叠度（0-1）=====
 export function computeKeywordOverlap(kwA: string[], kwB: string[]): number {
   if (kwA.length === 0 || kwB.length === 0) return 0;
   const setA = new Set(kwA);
   const intersection = kwB.filter((w) => setA.has(w)).length;
   const maxLen = Math.max(kwA.length, kwB.length);
   return intersection / maxLen;
 }
 
 // ===== 估测讨论热度 =====
 export function estimateDiscussionHeat(posts: Post[]): { totalPosts: number; uniqueSources: number } {
   const sources = new Set(posts.map((p) => p.sourceAccount));
   return { totalPosts: posts.length, uniqueSources: sources.size };
 }
