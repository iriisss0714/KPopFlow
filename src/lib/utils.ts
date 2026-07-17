 import { type PriorityLabel, PRIORITY_THRESHOLD } from "@/data/types";
 
 export function getPriorityLabel(score: number): PriorityLabel {
   if (score >= PRIORITY_THRESHOLD.high) return "high";
   if (score >= PRIORITY_THRESHOLD.medium) return "medium";
   return "normal";
 }
 
 export function formatRelativeTime(isoString: string): string {
   const now = Date.now();
   const date = new Date(isoString).getTime();
   const diffMs = now - date;
   const diffMin = Math.floor(diffMs / 60000);
   const diffHour = Math.floor(diffMin / 60);
   const diffDay = Math.floor(diffHour / 24);
   if (diffMin < 1) return "刚刚";
   if (diffMin < 60) return `${diffMin} 分钟前`;
   if (diffHour < 24) return `${diffHour} 小时前`;
   if (diffDay < 7) return `${diffDay} 天前`;
   return new Date(isoString).toLocaleDateString("zh-CN", { month: "short", day: "numeric" });
 }
 
 export function formatTime(isoString: string): string {
   return new Date(isoString).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", hour12: false });
 }
 
 export function truncate(text: string, maxLen: number): string {
   if (text.length <= maxLen) return text;
   return text.slice(0, maxLen) + "...";
 }
 
 export function uid(): string {
   return Math.random().toString(36).slice(2, 10);
 }
