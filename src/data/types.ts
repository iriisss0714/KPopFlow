 // ===== 平台与内容类型 =====
 export type PlatformType = "x" | "instagram" | "weibo" | "threads";
 export type ContentCategory = "comeback" | "official" | "variety" | "daily" | "news" | "fan" | "other";
 export type ConfidenceLevel = "high" | "mid" | "low";
 export type PriorityLabel = "high" | "medium" | "normal";
 export type TabId = "home" | "trending" | "search" | "profile";
 
 // ===== 偶像 =====
 export interface Idol {
   id: string;
   name: string;
   koreanName?: string;
   avatar: string;
   coverImage?: string;
   debutYear?: number;
   fandomName?: string;
   isFollowing: boolean;
   platformActivity: Partial<Record<PlatformType, boolean>>;
 }
 
 // ===== 帖文 / 内容 =====
 export interface Post {
   id: string;
   platform: PlatformType;
   sourceAccount: string;
   sourceAvatar?: string;
   content: string;
   originalContent?: string;
   language: "ko" | "en" | "zh" | "ja";
   images?: string[];
   timestamp: string;
   url: string;
   priorityScore: number;
   priorityLabel: PriorityLabel;
   isClustered: boolean;
   clusterId?: string;
   idolId: string;
 }
 
 // ===== AI 摘要 =====
 export interface AISummary {
   id: string;
   title: string;
   content: string;
   backgroundContext?: string;
   confidence: ConfidenceLevel;
   relatedPostCount: number;
   postIds: string[];
   category: ContentCategory;
   idolId: string;
   idolName: string;
   timestamp: string;
   priorityScore: number;
 }
 
 // ===== 每日摘要 =====
 export interface DailySummary {
   date: string;
   summaries: AISummary[];
   totalImportantEvents: number;
   generatedAt: string;
 }
 
 // ===== 通知 =====
 export interface AppNotification {
   id: string;
   title: string;
   body: string;
   type: "priority" | "summary" | "system";
   read: boolean;
   timestamp: string;
   relatedItemId?: string;
   idolId?: string;
 }
 
 // ===== 用户偏好 =====
 export interface UserPreferences {
   language: "zh" | "en" | "ko";
   summaryLanguage: "zh" | "en" | "ko";
   contentPreference: "comeback_first" | "variety_first" | "all";
   pushEnabled: boolean;
   quietHoursStart?: string;
   quietHoursEnd?: string;
   dailySummaryTime: string;
 }
 
 // ===== 应用状态 =====
 export interface AppState {
   userId: string;
   phone: string;
   followingIdols: Idol[];
   preferences: UserPreferences;
   notifications: AppNotification[];
   currentTab: TabId;
   selectedIdolId: string | null;
 }
 
 // ===== 平台元数据 =====
 export const PLATFORM_META: Record<PlatformType, { label: string; color: string }> = {
   x: { label: "X", color: "#000000" },
   instagram: { label: "Instagram", color: "#E4405F" },
   weibo: { label: "微博", color: "#E6162D" },
   threads: { label: "Threads", color: "#000000" },
 };
 
 export const PRIORITY_THRESHOLD = { high: 7, medium: 4 };
