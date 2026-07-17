 import type { Idol, Post, AISummary, DailySummary, AppNotification, AppState, UserPreferences } from "./types";
 
 export const MOCK_IDOLS: Idol[] = [
   {
     id: "bts", name: "BTS", koreanName: "방탄소년단",
     avatar: "https://ui-avatars.com/api/?name=BTS&background=6C5CE7&color=fff&size=80",
     coverImage: "https://picsum.photos/seed/bts/600/300",
     debutYear: 2013, fandomName: "ARMY", isFollowing: true,
     platformActivity: { x: true, instagram: true, weibo: true },
   },
   {
     id: "ive", name: "IVE", koreanName: "아이브",
     avatar: "https://ui-avatars.com/api/?name=IVE&background=FF6B6B&color=fff&size=80",
     coverImage: "https://picsum.photos/seed/ive/600/300",
     debutYear: 2021, fandomName: "DIVE", isFollowing: true,
     platformActivity: { x: true, instagram: true, weibo: false },
   },
   {
     id: "aespa", name: "aespa", koreanName: "에스파",
     avatar: "https://ui-avatars.com/api/?name=aespa&background=4ECDC4&color=fff&size=80",
     coverImage: "https://picsum.photos/seed/aespa/600/300",
     debutYear: 2020, fandomName: "MY", isFollowing: true,
     platformActivity: { x: true, instagram: true, weibo: true },
   },
   {
     id: "lesserafim", name: "LE SSERAFIM", koreanName: "르세라핌",
     avatar: "https://ui-avatars.com/api/?name=LE+SSERAFIM&background=F59E0B&color=fff&size=80",
     debutYear: 2022, fandomName: "FEARNOT", isFollowing: true,
     platformActivity: { x: true, instagram: true, weibo: false },
   },
   {
     id: "newjeans", name: "NewJeans", koreanName: "뉴진스",
     avatar: "https://ui-avatars.com/api/?name=NewJeans&background=A78BFA&color=fff&size=80",
     debutYear: 2022, fandomName: "Bunnies", isFollowing: false,
     platformActivity: { x: true, instagram: true, weibo: false },
   },
 ];
 
 const NOW = Date.now();
 const MIN = 60000;
 const HOUR = 3600000;
 
 export const MOCK_POSTS: Post[] = [
   {
     id: "p1", platform: "x", sourceAccount: "BTS Official",
     content: "BTS (방탄소년단) will make their highly anticipated comeback on August 15th with new album 'ETERNAL'. Pre-order starts July 20th.",
     originalContent: "BTS (방탄소년단)가 8월 15일 새 앨범 'ETERNAL'로 컴백합니다. 7월 20일부터 선주문이 시작됩니다.",
     language: "en", idolId: "bts",
     timestamp: new Date(NOW - 8 * MIN).toISOString(),
     url: "https://x.com/bts", priorityScore: 9, priorityLabel: "high", isClustered: true, clusterId: "c1",
   },
   {
     id: "p2", platform: "instagram", sourceAccount: "bts.bighitofficial",
     content: "ETERNAL - Comeback Teaser Photo #1",
     images: ["https://picsum.photos/seed/bts-teaser/400/400"],
     language: "en", idolId: "bts",
     timestamp: new Date(NOW - 10 * MIN).toISOString(),
     url: "https://instagram.com/bts.bighitofficial", priorityScore: 9, priorityLabel: "high", isClustered: true, clusterId: "c1",
   },
   {
     id: "p3", platform: "weibo", sourceAccount: "韩国me2day",
     content: "【BTS回归】防弹少年团确定于8月15日回归，新专辑《ETERNAL》预告照公开！",
     language: "zh", idolId: "bts",
     timestamp: new Date(NOW - 12 * MIN).toISOString(),
     url: "https://weibo.com", priorityScore: 8, priorityLabel: "high", isClustered: true, clusterId: "c1",
   },
   {
     id: "p4", platform: "x", sourceAccount: "IVE Official",
     content: "IVE's new variety show '1,2,3 IVE' premieres TODAY at 8PM KST on Mnet! Don't miss it! 🎉",
     language: "en", idolId: "ive",
     timestamp: new Date(NOW - 23 * MIN).toISOString(),
     url: "https://x.com/iveofficial", priorityScore: 8, priorityLabel: "high", isClustered: true, clusterId: "c2",
   },
   {
     id: "p5", platform: "instagram", sourceAccount: "IVE Official",
     content: "Tonight at 8PM KST! 🎬 #123IVE #IVE",
     images: ["https://picsum.photos/seed/ive-variety/400/400"],
     language: "en", idolId: "ive",
     timestamp: new Date(NOW - 25 * MIN).toISOString(),
     url: "https://instagram.com/iveofficial", priorityScore: 7, priorityLabel: "high", isClustered: true, clusterId: "c2",
   },
   {
     id: "p6", platform: "instagram", sourceAccount: "aespa_official",
     content: "Happy Birthday to our lovely WINTER! 🎂🎉",
     images: ["https://picsum.photos/seed/winter-bday/400/400"],
     language: "en", idolId: "aespa",
     timestamp: new Date(NOW - 1 * HOUR).toISOString(),
     url: "https://instagram.com/aespa_official", priorityScore: 6, priorityLabel: "medium", isClustered: false,
   },
   {
     id: "p7", platform: "x", sourceAccount: "LE SSERAFIM",
     content: "Thank you FEARNOT for the amazing support at the fan meeting! 🫶 We love you!",
     language: "en", idolId: "lesserafim",
     timestamp: new Date(NOW - 2 * HOUR).toISOString(),
     url: "https://x.com/lesserafim", priorityScore: 4, priorityLabel: "normal", isClustered: false,
   },
   {
     id: "p8", platform: "x", sourceAccount: "BTS News",
     content: "BTS's 'ETERNAL' pre-orders expected to break records - analysts predict 5M+ pre-orders in first week.",
     language: "en", idolId: "bts",
     timestamp: new Date(NOW - 15 * MIN).toISOString(),
     url: "https://x.com/btsnews", priorityScore: 5, priorityLabel: "medium", isClustered: true, clusterId: "c1",
   },
   {
     id: "p9", platform: "instagram", sourceAccount: "aespa_official",
     content: "Behind the scenes at today's rehearsal 🎤",
     images: ["https://picsum.photos/seed/aespa-rehearsal/400/400"],
     language: "en", idolId: "aespa",
     timestamp: new Date(NOW - 3 * HOUR).toISOString(),
     url: "https://instagram.com/aespa_official", priorityScore: 3, priorityLabel: "normal", isClustered: false,
   },
   {
     id: "p10", platform: "weibo", sourceAccount: "aespa中文站",
     content: "aespa冬季生日快乐！🎂 今天冬季在粉丝群里发了语音问候，好甜！",
     language: "zh", idolId: "aespa",
     timestamp: new Date(NOW - 90 * MIN).toISOString(),
     url: "https://weibo.com", priorityScore: 4, priorityLabel: "normal", isClustered: false,
   },
 ];
 
 export const MOCK_SUMMARIES: AISummary[] = [
   {
     id: "s1", title: "BTS 回归预告", idolName: "BTS", idolId: "bts",
     content: "BTS 于今晚在官方 X 账号发布回归预告，确认新专辑《ETERNAL》将于 8 月 15 日发行。这是他们继《Proof》后时隔约 8 个月的回归。",
     backgroundContext: "上一张专辑《Proof》为精选专辑，此次为全新原创专辑。业界预测首批预购量将突破 500 万张。",
     confidence: "high", relatedPostCount: 3, postIds: ["p1", "p2", "p8"],
     category: "comeback", timestamp: new Date(NOW - 8 * MIN).toISOString(), priorityScore: 9,
   },
   {
     id: "s2", title: "IVE 新综艺首播", idolName: "IVE", idolId: "ive",
     content: "IVE 首档团综《1,2,3 IVE》将于今晚 8 点（KST）在 Mnet 首播。成员全员出演。",
     confidence: "high", relatedPostCount: 2, postIds: ["p4", "p5"],
     category: "variety", timestamp: new Date(NOW - 23 * MIN).toISOString(), priorityScore: 8,
   },
   {
     id: "s3", title: "aespa Winter 生日", idolName: "aespa", idolId: "aespa",
     content: "aespa 成员 Winter 迎来生日，官方 IG 发布生日祝贺照片。粉丝在微博等平台送上祝福。",
     confidence: "mid", relatedPostCount: 1, postIds: ["p6"],
     category: "daily", timestamp: new Date(NOW - 1 * HOUR).toISOString(), priorityScore: 6,
   },
 ];
 
 export const MOCK_DAILY_SUMMARY: DailySummary = {
   date: new Date().toISOString().slice(0, 10),
   summaries: MOCK_SUMMARIES,
   totalImportantEvents: 3,
   generatedAt: new Date().toISOString(),
 };
 
 export const MOCK_NOTIFICATIONS: AppNotification[] = [
   {
     id: "n1", title: "BTS 回归预告", body: "BTS 发布新专辑回归预告，8 月 15 日回归",
     type: "priority", read: false, timestamp: new Date(NOW - 8 * MIN).toISOString(),
     relatedItemId: "s1", idolId: "bts",
   },
   {
     id: "n2", title: "IVE 新综艺今晚首播", body: "团综《1,2,3 IVE》今晚 8 点首播",
     type: "priority", read: true, timestamp: new Date(NOW - 25 * MIN).toISOString(),
     relatedItemId: "s2", idolId: "ive",
   },
 ];
 
 export const DEFAULT_PREFERENCES: UserPreferences = {
   language: "zh",
   summaryLanguage: "zh",
   contentPreference: "all",
   pushEnabled: true,
   dailySummaryTime: "21:00",
 };
 
 export const INITIAL_APP_STATE: AppState = {
   userId: "user_001",
   phone: "138****1234",
   followingIdols: MOCK_IDOLS.filter((i) => i.isFollowing),
   preferences: DEFAULT_PREFERENCES,
   notifications: MOCK_NOTIFICATIONS,
   currentTab: "home",
   selectedIdolId: null,
 };
 
 export function getPostsForTimeline(idolId?: string | null): Post[] {
   let posts = [...MOCK_POSTS];
   if (idolId) posts = posts.filter((p) => p.idolId === idolId);
   return posts.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
 }
 
 export function getPriorityPosts(idolId?: string | null): Post[] {
   return getPostsForTimeline(idolId).filter((p) => p.priorityLabel === "high");
 }
 
 export function getSummariesForToday(): AISummary[] {
   return [...MOCK_SUMMARIES].sort((a, b) => b.priorityScore - a.priorityScore);
 }
 
 export function getRecentPosts(limit: number = 3, idolId?: string | null): Post[] {
   return getPostsForTimeline(idolId).slice(0, limit);
 }
