 "use client";
 
 import { useState } from "react";
 import { ArrowLeft, Share2, ChevronDown } from "lucide-react";
 import { useRouter } from "next/navigation";
 import SummaryCard from "@/components/cards/summary-card";
 import { getSummariesForToday } from "@/data/mock-data";
 import type { ContentCategory } from "@/data/types";
 
 const CATEGORY_TABS: { key: ContentCategory | "all"; label: string }[] = [
   { key: "all", label: "全部" },
   { key: "comeback", label: "回归预告" },
   { key: "variety", label: "综艺" },
   { key: "official", label: "官宣" },
   { key: "daily", label: "日常" },
 ];
 
 function getDateLabel(d: Date): string {
   const y = d.getFullYear();
   const m = d.getMonth() + 1;
   const day = d.getDate();
   const w = ["日", "一", "二", "三", "四", "五", "六"][d.getDay()];
   return `${y}年${m}月${day}日 周${w}`;
 }
 
 export default function SummariesPage() {
   const router = useRouter();
   const [selectedDate, setSelectedDate] = useState(new Date());
   const [activeCategory, setActiveCategory] = useState<ContentCategory | "all">("all");
   const [showDatePicker, setShowDatePicker] = useState(false);
 
   const allSummaries = getSummariesForToday();
   const filtered =
     activeCategory === "all"
       ? allSummaries
       : allSummaries.filter((s) => s.category === activeCategory);
 
   const recentDates = Array.from({ length: 7 }, (_, i) => {
     const d = new Date();
     d.setDate(d.getDate() - i);
     return d;
   });
 
   return (
     <div className="min-h-dvh bg-gray-50">
       {/* 导航栏 */}
       <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur-md">
         <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
           <button onClick={() => router.back()} className="flex items-center gap-1 text-sm text-gray-600">
             <ArrowLeft className="h-4 w-4" />
             返回
           </button>
           <h1 className="text-base font-semibold text-gray-900">今日摘要</h1>
           <button className="flex items-center gap-1 text-sm text-violet-600">
             <Share2 className="h-4 w-4" />
             分享
           </button>
         </div>
       </header>
 
       {/* 日期选择器 */}
       <div className="relative mx-auto max-w-lg px-4 pt-3">
         <button
           onClick={() => setShowDatePicker(!showDatePicker)}
           className="flex w-full items-center justify-between rounded-lg bg-white px-3.5 py-2.5 text-sm shadow-sm"
         >
           <span className="font-medium text-gray-800">{getDateLabel(selectedDate)}</span>
           <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${showDatePicker ? "rotate-180" : ""}`} />
         </button>
         {showDatePicker && (
           <div className="absolute left-4 right-4 top-full z-30 mt-1 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-lg">
             {recentDates.map((d) => {
               const isToday = d.toDateString() === new Date().toDateString();
               return (
                 <button
                   key={d.toISOString()}
                   onClick={() => {
                     setSelectedDate(d);
                     setShowDatePicker(false);
                   }}
                   className={`flex w-full items-center justify-between px-4 py-2.5 text-sm transition-colors hover:bg-gray-50 ${
                     d.toDateString() === selectedDate.toDateString() ? "font-semibold text-violet-600" : "text-gray-700"
                   }`}
                 >
                   <span>{getDateLabel(d)}</span>
                   {isToday && <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[11px] text-violet-600">今天</span>}
                 </button>
               );
             })}
           </div>
         )}
       </div>
 
       {/* 分类标签 */}
       <div className="mx-auto max-w-lg overflow-x-auto px-4 pt-3">
         <div className="flex items-center gap-2">
           {CATEGORY_TABS.map((tab) => {
             const isActive = activeCategory === tab.key;
             return (
               <button
                 key={tab.key}
                 onClick={() => setActiveCategory(tab.key)}
                 className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                   isActive
                     ? "bg-violet-600 text-white"
                     : "bg-white text-gray-600 shadow-sm hover:bg-gray-100"
                 }`}
               >
                 {tab.label}
               </button>
             );
           })}
         </div>
       </div>
 
       {/* 摘要列表 */}
       <div className="mx-auto max-w-lg space-y-3 px-4 pt-3">
         {filtered.length === 0 ? (
           <div className="flex flex-col items-center justify-center py-16 text-sm text-gray-400">
             <p className="text-lg">📭</p>
             <p className="mt-2">该分类下暂无摘要</p>
           </div>
         ) : (
           filtered.map((s) => <SummaryCard key={s.id} summary={s} />)
         )}
       </div>
 
       {/* 底部操作 */}
       <div className="mx-auto max-w-lg px-4 pb-24 pt-6">
         <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 py-3 text-sm font-semibold text-white shadow-lg transition-opacity hover:opacity-90">
           <Share2 className="h-4 w-4" />
           生成分享卡片
         </button>
       </div>
     </div>
   );
 }
