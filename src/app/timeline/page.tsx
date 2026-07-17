 "use client";
 
 import { useState, useRef, useEffect, useMemo } from "react";
 import { ArrowLeft, ChevronDown, Sparkles } from "lucide-react";
 import { useRouter } from "next/navigation";
 import Link from "next/link";
 import { useAppState } from "@/context/app-context";
 import { MOCK_POSTS } from "@/data/mock-data";
 import { PLATFORM_META, type PlatformType, type Post } from "@/data/types";
 import ContentCard from "@/components/cards/content-card";
 
 type SortMode = "time" | "priority";
 type PlatformFilter = "all" | PlatformType;
 
 const PLATFORM_OPTIONS: { key: PlatformFilter; label: string }[] = [
   { key: "all", label: "全部平台" },
   { key: "x", label: "X" },
   { key: "instagram", label: "Instagram" },
   { key: "weibo", label: "微博" },
 ];
 
 function getDateLabel(dateKey: string): string {
   const date = new Date(dateKey);
   const today = new Date();
   const yesterday = new Date(today);
   yesterday.setDate(yesterday.getDate() - 1);
   if (date.toDateString() === today.toDateString()) return "今天";
   if (date.toDateString() === yesterday.toDateString()) return "昨天";
   return date.toLocaleDateString("zh-CN", { month: "short", day: "numeric", year: "numeric" });
 }
 
 export default function TimelinePage() {
   const router = useRouter();
   const { state } = useAppState();
 
   const [selectedIdol, setSelectedIdol] = useState<string | null>(null);
   const [sortMode, setSortMode] = useState<SortMode>("time");
   const [platformFilter, setPlatformFilter] = useState<PlatformFilter>("all");
   const [priorityOnly, setPriorityOnly] = useState(false);
   const [showSortMenu, setShowSortMenu] = useState(false);
   const [showPlatformMenu, setShowPlatformMenu] = useState(false);
   const [visibleCount, setVisibleCount] = useState(10);
 
   const loadMoreRef = useRef<HTMLDivElement>(null);
   const ITEMS_PER_PAGE = 6;
 
   const filteredPosts = useMemo(() => {
     let posts = [...MOCK_POSTS];
     if (selectedIdol) posts = posts.filter((p) => p.idolId === selectedIdol);
     if (platformFilter !== "all") posts = posts.filter((p) => p.platform === platformFilter);
     if (priorityOnly) posts = posts.filter((p) => p.priorityLabel === "high");
     if (sortMode === "priority") {
       posts.sort((a, b) => b.priorityScore - a.priorityScore || new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
     } else {
       posts.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
     }
     return posts;
   }, [selectedIdol, sortMode, platformFilter, priorityOnly]);
 
   useEffect(() => {
     const observer = new IntersectionObserver(
       (entries) => {
         if (entries[0].isIntersecting) {
           setVisibleCount((prev) => Math.min(prev + ITEMS_PER_PAGE, filteredPosts.length));
         }
       },
       { threshold: 0.1 }
     );
     const el = loadMoreRef.current;
     if (el) observer.observe(el);
     return () => { if (el) observer.unobserve(el); };
   }, [filteredPosts.length]);
 
   useEffect(() => {
     setVisibleCount(10);
   }, [selectedIdol, sortMode, platformFilter, priorityOnly]);
 
   const visiblePosts = filteredPosts.slice(0, visibleCount);
 
   const groupedPosts = useMemo(() => {
     const groups = new Map<string, Post[]>();
     for (const post of visiblePosts) {
       const key = new Date(post.timestamp).toDateString();
       const group = groups.get(key) || [];
       group.push(post);
       groups.set(key, group);
     }
     return groups;
   }, [visiblePosts]);
 
   return (
     <div className="min-h-dvh bg-gray-50">
       {/* Header */}
       <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur-md">
         <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
           <button onClick={() => router.back()} className="flex items-center gap-1 text-sm text-gray-600">
             <ArrowLeft className="h-4 w-4" /> 返回
           </button>
           <h1 className="text-base font-semibold text-gray-900">时间线</h1>
           <div className="w-12" />
         </div>
       </header>
 
       {/* Idol filter pills */}
       <div className="mx-auto max-w-lg overflow-x-auto border-b border-gray-100 bg-white px-4">
         <div className="flex items-center gap-2 py-2.5">
           <button
             onClick={() => setSelectedIdol(null)}
             className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
               !selectedIdol ? "bg-violet-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
             }`}
           >
             全部
           </button>
           {state.followingIdols.map((idol) => (
             <button
               key={idol.id}
               onClick={() => setSelectedIdol(idol.id)}
               className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                 selectedIdol === idol.id ? "bg-violet-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
               }`}
             >
               {idol.name}
             </button>
           ))}
         </div>
       </div>
 
       {/* Sort & filter row */}
       <div className="sticky top-[93px] z-30 border-b border-gray-100 bg-white/95 backdrop-blur-md">
         <div className="mx-auto flex max-w-lg items-center gap-3 px-4 py-2.5">
           <div className="relative">
             <button
               onClick={() => { setShowSortMenu(!showSortMenu); setShowPlatformMenu(false); }}
               className="flex items-center gap-1 rounded-lg bg-gray-100 px-2.5 py-1.5 text-xs text-gray-600"
             >
               {sortMode === "time" ? "时间排序" : "优先级排序"}
               <ChevronDown className="h-3 w-3" />
             </button>
             {showSortMenu && (
               <div className="absolute left-0 top-full z-30 mt-1 w-32 overflow-hidden rounded-lg border border-gray-100 bg-white shadow-lg">
                 {(["time", "priority"] as SortMode[]).map((mode) => (
                   <button key={mode} onClick={() => { setSortMode(mode); setShowSortMenu(false); }}
                     className="w-full px-3 py-2 text-left text-xs text-gray-700 hover:bg-gray-50">
                     {mode === "time" ? "时间排序" : "优先级排序"}
                   </button>
                 ))}
               </div>
             )}
           </div>
 
           <div className="relative">
             <button
               onClick={() => { setShowPlatformMenu(!showPlatformMenu); setShowSortMenu(false); }}
               className="flex items-center gap-1 rounded-lg bg-gray-100 px-2.5 py-1.5 text-xs text-gray-600"
             >
               {PLATFORM_OPTIONS.find((o) => o.key === platformFilter)?.label}
               <ChevronDown className="h-3 w-3" />
             </button>
             {showPlatformMenu && (
               <div className="absolute left-0 top-full z-30 mt-1 w-36 overflow-hidden rounded-lg border border-gray-100 bg-white shadow-lg">
                 {PLATFORM_OPTIONS.map((opt) => (
                   <button key={opt.key} onClick={() => { setPlatformFilter(opt.key); setShowPlatformMenu(false); }}
                     className="w-full px-3 py-2 text-left text-xs text-gray-700 hover:bg-gray-50">
                     {opt.label}
                   </button>
                 ))}
               </div>
             )}
           </div>
 
           <button
             onClick={() => setPriorityOnly(!priorityOnly)}
             className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
               priorityOnly ? "bg-red-50 text-red-600" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
             }`}
           >
             <Sparkles className="h-3 w-3" />
             仅高优先级
           </button>
 
           <span className="ml-auto text-[11px] text-gray-400">{filteredPosts.length} 条</span>
         </div>
       </div>
 
       {/* Content area */}
       <div className="mx-auto max-w-lg space-y-3 px-4 pb-24 pt-4">
         {filteredPosts.length === 0 ? (
           <div className="flex flex-col items-center py-20 text-sm text-gray-400">
             <p className="text-3xl">📭</p>
             <p className="mt-2">当前筛选条件下没有内容</p>
             <button
               onClick={() => { setSelectedIdol(null); setPlatformFilter("all"); setPriorityOnly(false); }}
               className="mt-2 text-xs text-violet-600"
             >
               清除筛选条件
             </button>
           </div>
         ) : (
           Array.from(groupedPosts.entries()).map(([dateKey, posts]) => (
             <div key={dateKey}>
               <div className="flex items-center gap-3 py-1.5">
                 <div className="h-px flex-1 bg-gray-200" />
                 <span className="shrink-0 text-xs font-medium text-gray-400">{getDateLabel(dateKey)}</span>
                 <div className="h-px flex-1 bg-gray-200" />
               </div>
               <div className="space-y-2.5">
                 {posts.map((post) => (
                   <Link key={post.id} href={`/content/${post.id}`}>
                     <ContentCard post={post} compact={false} />
                   </Link>
                 ))}
               </div>
             </div>
           ))
         )}
 
         <div ref={loadMoreRef} className="h-4" />
 
         {visibleCount < filteredPosts.length && (
           <div className="flex justify-center py-4">
             <div className="skeleton h-8 w-8 rounded-full" />
           </div>
         )}
         {visibleCount >= filteredPosts.length && filteredPosts.length > 0 && (
           <p className="py-4 text-center text-xs text-gray-400">已加载全部内容</p>
         )}
       </div>
     </div>
   );
 }
