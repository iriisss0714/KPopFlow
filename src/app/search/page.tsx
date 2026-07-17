 "use client";
 
 import { useState, useRef, useEffect, useCallback } from "react";
 import { Search, X, TrendingUp, Clock, ExternalLink, Sparkles } from "lucide-react";
 import { useRouter } from "next/navigation";
 import Link from "next/link";
 import { MOCK_IDOLS } from "@/data/mock-data";
 import { PLATFORM_META } from "@/data/types";
 import { getHotTopics, search } from "@/lib/search";
 import type { HotTopic, SearchResults } from "@/lib/search";
 
 type ResultTab = "all" | "idol" | "event" | "post";
 
 export default function SearchPage() {
   const router = useRouter();
   const inputRef = useRef<HTMLInputElement>(null);
   const [query, setQuery] = useState("");
   const [results, setResults] = useState<SearchResults | null>(null);
   const [activeTab, setActiveTab] = useState<ResultTab>("all");
   const [searchHistory, setSearchHistory] = useState<string[]>(["BTS 新专辑", "IVE 综艺"]);
   const [isSearching, setIsSearching] = useState(false);
 
   const hotTopics = getHotTopics();
 
   useEffect(() => {
     inputRef.current?.focus();
   }, []);
 
   const doSearch = useCallback((q: string) => {
     setQuery(q);
     if (q.trim()) {
       setResults(search(q));
       setIsSearching(true);
     } else {
       setResults(null);
       setIsSearching(false);
     }
   }, []);
 
   const handleSubmit = () => {
     if (!query.trim()) return;
     setSearchHistory((prev) => {
       const filtered = prev.filter((h) => h !== query);
       return [query, ...filtered].slice(0, 10);
     });
     doSearch(query);
   };
 
   const clearSearch = () => {
     setQuery("");
     setResults(null);
     setIsSearching(false);
     setActiveTab("all");
     inputRef.current?.focus();
   };
 
   const totalResults = results ? results.totalResults : 0;
   const showIdols = results && (activeTab === "all" || activeTab === "idol");
   const showSummaries = results && (activeTab === "all" || activeTab === "event");
   const showPosts = results && (activeTab === "all" || activeTab === "post");
 
   return (
     <div className="min-h-dvh bg-gray-50">
       <div className="sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur-md">
         <div className="mx-auto flex max-w-lg items-center gap-2 px-4 py-3">
           <div className="flex flex-1 items-center gap-2 rounded-xl bg-gray-100 px-3.5 py-2.5">
             <Search className="h-4 w-4 shrink-0 text-gray-400" />
             <input
               ref={inputRef}
               type="text"
               value={query}
               onChange={(e) => doSearch(e.target.value)}
               onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
               placeholder="搜索偶像、事件、关键词..."
               className="w-full bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400"
             />
             {query && (
               <button onClick={clearSearch} className="shrink-0">
                 <X className="h-4 w-4 text-gray-400" />
               </button>
             )}
           </div>
           {isSearching && (
             <button onClick={clearSearch} className="shrink-0 text-sm text-gray-500">取消</button>
           )}
         </div>
       </div>
 
       <div className="mx-auto max-w-lg">
         {!isSearching ? (
           <div className="space-y-5 px-4 pt-4">
             <section>
               <h2 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-gray-800">
                 <TrendingUp className="h-4 w-4 text-red-500" />
                 今日热门搜索
               </h2>
               <div className="space-y-1">
                 {hotTopics.map((topic) => (
                   <button key={topic.rank} onClick={() => doSearch(topic.label)}
                     className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left transition-colors hover:bg-gray-100">
                     <span className={`w-5 text-center text-sm font-bold ${topic.rank <= 3 ? "text-red-500" : "text-gray-400"}`}>
                       {topic.rank}
                     </span>
                     <div className="flex-1">
                       <p className="text-sm font-medium text-gray-800">{topic.label}</p>
                       <p className="text-[11px] text-gray-400">热度 {topic.heat} · {topic.sourceCount} 个来源</p>
                     </div>
                     {topic.rank <= 3 && <span className="text-xs text-red-400">{["Hot", "🔥", "🔥"][topic.rank - 1]}</span>}
                   </button>
                 ))}
               </div>
             </section>
 
             {searchHistory.length > 0 && (
               <section>
                 <div className="mb-2 flex items-center justify-between">
                   <h2 className="flex items-center gap-1.5 text-sm font-semibold text-gray-800">
                     <Clock className="h-4 w-4 text-gray-400" /> 最近搜索
                   </h2>
                   <button onClick={() => setSearchHistory([])} className="text-xs text-gray-400 hover:text-gray-600">清空</button>
                 </div>
                 <div className="flex flex-wrap gap-2">
                   {searchHistory.map((h, i) => (
                     <button key={`${h}-${i}`} onClick={() => doSearch(h)}
                       className="rounded-full bg-white px-3.5 py-1.5 text-xs text-gray-600 shadow-sm transition-colors hover:bg-gray-100">
                       {h}
                     </button>
                   ))}
                 </div>
               </section>
             )}
 
             <section className="rounded-xl border border-dashed border-gray-200 bg-white p-4">
               <p className="text-sm font-medium text-gray-700">添加新偶像</p>
               <p className="mt-0.5 text-xs text-gray-400">搜索 idol 名称，关注后自动聚合动态</p>
               <button onClick={() => inputRef.current?.focus()} className="mt-2 rounded-lg bg-violet-50 px-3 py-1.5 text-xs font-medium text-violet-600 transition-colors hover:bg-violet-100">
                 去搜索
               </button>
             </section>
           </div>
         ) : (
           <div className="px-4 pt-3">
             <div className="mb-3 flex items-center gap-2">
               {[
                 { key: "all" as ResultTab, label: `全部 (${totalResults})` },
                 { key: "idol" as ResultTab, label: `偶像 (${results?.idols.length || 0})` },
                 { key: "event" as ResultTab, label: `事件 (${results?.summaries.length || 0})` },
                 { key: "post" as ResultTab, label: `帖文 (${results?.posts.length || 0})` },
               ].map((tab) => (
                 <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                   className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                     activeTab === tab.key ? "bg-violet-600 text-white" : "bg-white text-gray-600 shadow-sm hover:bg-gray-100"
                   }`}>
                   {tab.label}
                 </button>
               ))}
             </div>
 
             {totalResults === 0 ? (
               <div className="flex flex-col items-center py-20 text-sm text-gray-400">
                 <p className="text-3xl">🔍</p>
                 <p className="mt-2">没有找到 &ldquo;{query}&rdquo; 相关的结果</p>
                 <p className="mt-1 text-xs">试试其他关键词</p>
               </div>
             ) : (
               <div className="space-y-4 pb-24">
                 {showIdols && results!.idols.length > 0 && (
                   <section>
                     <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
                       偶像 ({results!.idols.length})
                     </h3>
                     <div className="space-y-2">
                       {results!.idols.map((idol) => (
                         <div key={idol.id} className="flex items-center justify-between rounded-xl bg-white p-3 shadow-sm">
                           <Link href={`/idol/${idol.id}`} className="flex items-center gap-3 flex-1">
                             <img src={idol.avatar} alt={idol.name} className="h-10 w-10 rounded-full object-cover" />
                             <div>
                               <p className="text-sm font-semibold text-gray-900">{idol.name}</p>
                               <p className="text-xs text-gray-400">
                                 {idol.koreanName} {idol.debutYear ? `· ${idol.debutYear}年出道` : ""}
                               </p>
                             </div>
                           </Link>
                           <button className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                             idol.isFollowing ? "bg-gray-100 text-gray-500" : "bg-violet-600 text-white"
                           }`}>
                             {idol.isFollowing ? "已关注" : "+ 关注"}
                           </button>
                         </div>
                       ))}
                     </div>
                   </section>
                 )}
 
                 {showSummaries && results!.summaries.length > 0 && (
                   <section>
                     <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
                       事件 ({results!.summaries.length})
                     </h3>
                     <div className="space-y-2">
                       {results!.summaries.map((s) => (
                         <Link key={s.id} href={`/content/${s.postIds[0]}`}
                           className="block rounded-xl border border-gray-100 bg-white p-3 shadow-sm transition-shadow hover:shadow-md">
                           <div className="flex items-start gap-2">
                             {s.priorityScore >= 7 && (
                               <span className="inline-flex items-center gap-0.5 rounded-full bg-red-50 px-1.5 py-0.5 text-[10px] font-semibold text-red-600">
                                 <Sparkles className="h-2.5 w-2.5" /> Priority
                               </span>
                             )}
                             <span className="text-xs text-gray-400">{s.idolName}</span>
                           </div>
                           <p className="mt-1 text-sm font-medium text-gray-800">{s.title}</p>
                           <p className="mt-0.5 line-clamp-2 text-xs text-gray-500">{s.content}</p>
                         </Link>
                       ))}
                     </div>
                   </section>
                 )}
 
                 {showPosts && results!.posts.length > 0 && (
                   <section>
                     <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
                       帖文 ({results!.posts.length})
                     </h3>
                     <div className="space-y-2">
                       {results!.posts.slice(0, 10).map((p) => {
                         const meta = PLATFORM_META[p.platform];
                         return (
                           <Link key={p.id} href={`/content/${p.id}`}
                             className="block rounded-xl border border-gray-100 bg-white p-3 shadow-sm transition-shadow hover:shadow-md">
                             <div className="mb-1 flex items-center gap-2">
                               <span className="flex h-4 w-4 items-center justify-center rounded-full text-[8px] font-bold text-white"
                                 style={{ backgroundColor: meta.color }}>
                                 {p.platform === "x" ? "X" : p.platform === "instagram" ? "IG" : p.platform === "weibo" ? "W" : "T"}
                               </span>
                               <span className="text-xs font-medium text-gray-600">{p.sourceAccount}</span>
                               <span className="text-[10px] text-gray-400">
                                 {new Date(p.timestamp).toLocaleDateString("zh-CN", { month: "short", day: "numeric" })}
                               </span>
                             </div>
                             <p className="line-clamp-2 text-sm text-gray-700">{p.content}</p>
                           </Link>
                         );
                       })}
                     </div>
                   </section>
                 )}
               </div>
             )}
           </div>
         )}
       </div>
     </div>
   );
 }
