 "use client";
 
 import { useState } from "react";
 import { Flame, Sparkles, ChevronRight, Heart } from "lucide-react";
 import Link from "next/link";
 import { MOCK_IDOLS, MOCK_SUMMARIES } from "@/data/mock-data";
 import { useAppState } from "@/context/app-context";
 import { getHotTopics } from "@/lib/search";
 import type { AISummary } from "@/data/types";
 
 export default function TrendingPage() {
   const { state, dispatch } = useAppState();
   const [showAllTopics, setShowAllTopics] = useState(false);
   const hotTopics = getHotTopics();
 
   // 按 idol 分组的事件
   const groupedSummaries = new Map<string, AISummary[]>();
   for (const s of MOCK_SUMMARIES) {
     const group = groupedSummaries.get(s.idolId) || [];
     group.push(s);
     groupedSummaries.set(s.idolId, group);
   }
 
   // 你关注的 idol 中哪些有热点事件
   const followedWithEvents = state.followingIdols
     .filter((idol) => groupedSummaries.has(idol.id))
     .map((idol) => ({ idol, summaries: groupedSummaries.get(idol.id)! }));
 
   // 你可能感兴趣的（未关注但有热门事件的 idol）
   const recommended = MOCK_IDOLS
     .filter((idol) => !state.followingIdols.some((f) => f.id === idol.id) && groupedSummaries.has(idol.id))
     .map((idol) => ({ idol, summaries: groupedSummaries.get(idol.id)! }));
 
   const displayTopics = showAllTopics ? hotTopics : hotTopics.slice(0, 5);
 
   return (
     <div className="min-h-dvh bg-gray-50">
       {/* 导航栏 */}
       <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur-md">
         <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
           <h1 className="flex items-center gap-1.5 text-lg font-bold text-gray-900">
             <Flame className="h-5 w-5 text-orange-500" />
             热点
           </h1>
         </div>
       </header>
 
       <div className="mx-auto max-w-lg space-y-5 px-4 pb-24 pt-4">
         {/* 趋势话题榜 */}
         <section className="rounded-xl bg-white p-4 shadow-sm">
           <h2 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-gray-800">
             <Flame className="h-4 w-4 text-red-500" />
             今日 K-pop 趋势
           </h2>
           <div className="space-y-0.5">
             {displayTopics.map((topic) => (
               <Link key={topic.rank} href={`/search`}
                 className="flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-gray-50"
               >
                 <span className={`w-6 text-center text-sm font-bold ${
                   topic.rank <= 3 ? "text-red-500" : "text-gray-400"
                 }`}>
                   {topic.rank}
                 </span>
                 <div className="flex-1">
                   <p className="text-sm font-medium text-gray-800">{topic.label}</p>
                   <p className="text-[11px] text-gray-400">
                     热度 {topic.heat} · {topic.sourceCount} 个来源
                   </p>
                 </div>
                 {topic.rank === 1 && <span className="text-xs text-amber-500">🏆</span>}
               </Link>
             ))}
           </div>
           <button
             onClick={() => setShowAllTopics(!showAllTopics)}
             className="mt-2 flex w-full items-center justify-center gap-0.5 rounded-lg bg-gray-50 py-2 text-xs font-medium text-gray-500 hover:bg-gray-100"
           >
             {showAllTopics ? "收起" : `查看更多 (${hotTopics.length - 5})`}
           </button>
         </section>
 
         {/* 按 idol 分组的热门事件 */}
         {followedWithEvents.map(({ idol, summaries }) => (
           <section key={idol.id} className="rounded-xl bg-white p-4 shadow-sm">
             <div className="mb-2 flex items-center justify-between">
               <div className="flex items-center gap-2">
                 <img src={idol.avatar} alt={idol.name} className="h-6 w-6 rounded-full" />
                 <h3 className="text-sm font-semibold text-gray-800">{idol.name}</h3>
               </div>
               <Link href={`/idol/${idol.id}`} className="flex items-center gap-0.5 text-xs text-violet-600">
                查看主页 <ChevronRight className="h-3 w-3" />
               </Link>
             </div>
             <div className="space-y-2">
               {summaries.slice(0, 2).map((s) => (
                 <Link key={s.id} href={`/content/${s.postIds[0]}`}
                   className="block rounded-lg bg-gray-50 p-2.5 transition-colors hover:bg-gray-100"
                 >
                   <div className="flex items-start gap-1.5">
                     {s.priorityScore >= 7 && (
                       <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-red-500" />
                     )}
                     <div>
                       <p className="text-xs font-medium text-gray-800">{s.title}</p>
                       <p className="mt-0.5 line-clamp-1 text-[11px] text-gray-500">{s.content}</p>
                     </div>
                   </div>
                 </Link>
               ))}
             </div>
           </section>
         ))}
 
         {/* 你可能感兴趣 */}
         {recommended.length > 0 && (
           <section className="rounded-xl bg-white p-4 shadow-sm">
             <h3 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-gray-800">
               <Heart className="h-4 w-4 text-rose-400" />
               你可能感兴趣
             </h3>
             <div className="space-y-2.5">
               {recommended.map(({ idol, summaries }) => (
                 <div key={idol.id} className="flex items-center justify-between">
                   <Link href={`/idol/${idol.id}`} className="flex items-center gap-2.5 flex-1">
                     <img src={idol.avatar} alt={idol.name} className="h-9 w-9 rounded-full" />
                     <div>
                       <p className="text-sm font-medium text-gray-800">{idol.name}</p>
                       <p className="text-xs text-gray-400">{summaries.length} 个热点事件</p>
                     </div>
                   </Link>
                   <button
                     onClick={() => dispatch({ type: "FOLLOW_IDOL", idol: { ...idol, isFollowing: true } })}
                     className="rounded-lg bg-violet-50 px-3 py-1.5 text-xs font-medium text-violet-600 hover:bg-violet-100"
                   >
                     + 关注
                   </button>
                 </div>
               ))}
             </div>
           </section>
         )}
       </div>
     </div>
   );
 }
