 "use client";
 
 import { ChevronRight } from "lucide-react";
 import Link from "next/link";
 import NavBar from "@/components/ui/nav-bar";
 import IdolBar from "@/components/layout/idol-bar";
 import ContentCard from "@/components/cards/content-card";
 import { useAppState } from "@/context/app-context";
 import { getSummariesForToday, getPriorityPosts, getRecentPosts } from "@/data/mock-data";
 
 export default function HomePage() {
   const { state } = useAppState();
   const selectedIdol = state.selectedIdolId;
   const summaries = getSummariesForToday();
   const priorityPosts = getPriorityPosts(selectedIdol);
   const recentPosts = getRecentPosts(3, selectedIdol);
 
   return (
     <div className="min-h-dvh bg-gray-50">
       <NavBar />
       <IdolBar />
 
       {/* 今日摘要卡片 */}
       <section className="mx-auto max-w-lg px-4 pt-1">
         <Link href="/summaries" className="block w-full rounded-xl border border-gray-100 bg-gradient-to-br from-violet-50 to-indigo-50 p-3.5 text-left shadow-sm transition-shadow hover:shadow-md">
           <div className="flex items-center justify-between">
             <span className="flex items-center gap-1.5 text-sm font-semibold text-gray-800">
               <span className="text-base">📋</span>
               今天有 {summaries.length} 件重要事件
             </span>
             <ChevronRight className="h-4 w-4 text-gray-400" />
           </div>
           <div className="mt-1.5 space-y-1">
             {summaries.slice(0, 3).map((s) => (
               <p key={s.id} className="truncate text-sm text-gray-600">
                 <span className="font-medium text-gray-800">{s.idolName}</span> {s.title}
               </p>
             ))}
           </div>
         </Link>
       </section>
 
       {/* 优先关注内容 */}
       {priorityPosts.length > 0 && (
         <section className="mx-auto max-w-lg px-4 pt-4">
           <div className="mb-2 flex items-center justify-between">
             <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400">优先关注</h2>
           </div>
           <div className="space-y-2.5">
             {priorityPosts.slice(0, 3).map((post) => (
               <Link key={post.id} href={`/content/${post.id}`}>
                 <ContentCard post={post} compact />
               </Link>
             ))}
           </div>
         </section>
       )}
 
       {/* 最新动态预览 */}
       <section className="mx-auto max-w-lg px-4 pt-4">
         <div className="mb-2 flex items-center justify-between">
           <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400">最新动态</h2>
           <Link href="/timeline" className="flex items-center gap-0.5 text-xs font-medium text-violet-600">
             进入完整时间线
             <ChevronRight className="h-3.5 w-3.5" />
           </Link>
         </div>
         <div className="space-y-2.5">
           {recentPosts.map((post) => (
             <Link key={post.id} href={`/content/${post.id}`}>
               <ContentCard post={post} compact />
             </Link>
           ))}
         </div>
       </section>
 
       <div className="h-6" />
     </div>
   );
 }
