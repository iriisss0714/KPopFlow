 "use client";
 
 import { useState, useMemo } from "react";
 import { ArrowLeft, Heart, Calendar, Music, Tv, Users, Sparkles } from "lucide-react";
 import { useRouter, useParams } from "next/navigation";
 import Link from "next/link";
 import { MOCK_IDOLS, MOCK_POSTS, MOCK_SUMMARIES } from "@/data/mock-data";
 import { useAppState } from "@/context/app-context";
 import type { ContentCategory } from "@/data/types";
 import ContentCard from "@/components/cards/content-card";
 import SummaryCard from "@/components/cards/summary-card";
 
 const CATEGORY_TABS: { key: ContentCategory | "all"; label: string }[] = [
   { key: "all", label: "全部" },
   { key: "comeback", label: "回归" },
   { key: "variety", label: "综艺" },
   { key: "daily", label: "日常" },
   { key: "official", label: "官宣" },
 ];
 
 export default function IdolProfilePage() {
   const router = useRouter();
   const params = useParams();
   const { state, dispatch } = useAppState();
   const idolId = params.id as string;
 
   const [activeCategory, setActiveCategory] = useState<ContentCategory | "all">("all");
   const [isFollowing, setIsFollowing] = useState(
     state.followingIdols.some((i) => i.id === idolId)
   );
 
   const idol = MOCK_IDOLS.find((i) => i.id === idolId);
 
   if (!idol) {
     return (
       <div className="flex min-h-dvh items-center justify-center bg-gray-50">
         <div className="text-center">
           <p className="text-4xl">🔍</p>
           <p className="mt-2 text-sm text-gray-500">未找到该偶像</p>
           <button onClick={() => router.back()} className="mt-4 text-sm text-violet-600 underline">返回</button>
         </div>
       </div>
     );
   }
 
   const idolPosts = MOCK_POSTS.filter((p) => p.idolId === idolId)
     .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
 
   const idolSummaries = MOCK_SUMMARIES.filter((s) => s.idolId === idolId)
     .sort((a, b) => b.priorityScore - a.priorityScore);
 
   const filteredPosts = activeCategory === "all"
     ? idolPosts
     : idolPosts.filter((p) => {
         const summary = MOCK_SUMMARIES.find((s) => s.postIds.includes(p.id));
         return summary?.category === activeCategory;
       });
 
   const toggleFollow = () => {
     if (isFollowing) {
       dispatch({ type: "UNFOLLOW_IDOL", idolId });
     } else {
       dispatch({ type: "FOLLOW_IDOL", idol: { ...idol, isFollowing: true } });
     }
     setIsFollowing(!isFollowing);
   };
 
   // 计算关键信息卡片数据
   const comebackPosts = MOCK_SUMMARIES.filter((s) => s.idolId === idolId && s.category === "comeback");
   const varietyPosts = MOCK_SUMMARIES.filter((s) => s.idolId === idolId && s.category === "variety");
   const allSummaries = MOCK_SUMMARIES.filter((s) => s.idolId === idolId);
 
   const infoCards = [
     { icon: Music, label: "近期回归", value: comebackPosts.length > 0 ? comebackPosts[0].title.slice(0, 8) + "..." : "暂无", color: "text-violet-600" },
     { icon: Tv, label: "综艺出演", value: `${varietyPosts.length} 档`, color: "text-blue-600" },
     { icon: Users, label: "粉丝活动", value: `${idolPosts.filter((p) => p.priorityLabel === "high").length} 件`, color: "text-rose-600" },
     { icon: Sparkles, label: "近期动态", value: `${idolPosts.length} 条`, color: "text-amber-600" },
   ];
 
   return (
     <div className="min-h-dvh bg-gray-50">
       {/* 导航栏 */}
       <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur-md">
         <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
           <button onClick={() => router.back()} className="flex items-center gap-1 text-sm text-gray-600">
             <ArrowLeft className="h-4 w-4" /> 返回
           </button>
           <h1 className="text-base font-semibold text-gray-900">{idol.name}</h1>
           <button onClick={toggleFollow} className="flex items-center gap-1 text-sm">
             <Heart className={`h-4 w-4 ${isFollowing ? "fill-red-500 text-red-500" : "text-gray-400"}`} />
             <span className={isFollowing ? "text-red-500" : "text-gray-500"}>
               {isFollowing ? "已关注" : "关注"}
             </span>
           </button>
         </div>
       </header>
 
       {/* 封面区 */}
       <div className="relative h-52 overflow-hidden bg-gradient-to-br from-violet-600 to-indigo-800">
         {idol.coverImage && (
           <img src={idol.coverImage} alt="" className="h-full w-full object-cover opacity-40" />
         )}
         <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
         <div className="absolute bottom-0 left-0 right-0 px-4 pb-4">
           <h2 className="text-2xl font-bold text-white">{idol.name}</h2>
           <p className="mt-0.5 text-sm text-white/80">
             {idol.koreanName && `${idol.koreanName} · `}
             {idol.debutYear ? `${idol.debutYear}年出道` : ""}
             {idol.fandomName && ` · 粉丝名: ${idol.fandomName}`}
           </p>
         </div>
       </div>
 
       {/* 关键信息卡片 */}
       <div className="mx-auto max-w-lg px-4 -mt-6 relative z-10">
         <div className="grid grid-cols-4 gap-2 rounded-xl bg-white p-3 shadow-md">
           {infoCards.map((card) => (
             <div key={card.label} className="flex flex-col items-center gap-1">
               <card.icon className={`h-4 w-4 ${card.color}`} />
               <span className="text-[11px] font-medium text-gray-900 truncate max-w-full">{card.value}</span>
               <span className="text-[9px] text-gray-400">{card.label}</span>
             </div>
           ))}
         </div>
       </div>
 
       {/* 近期摘要 */}
       {idolSummaries.length > 0 && (
         <section className="mx-auto max-w-lg px-4 pt-4">
           <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
             近期的 {idolSummaries.length} 件重要事件
           </h3>
           <div className="space-y-2.5">
             {idolSummaries.slice(0, 2).map((s) => (
               <SummaryCard key={s.id} summary={s} compact />
             ))}
           </div>
           <Link href={`/timeline?idol=${idolId}`} className="mt-2 flex items-center justify-center gap-0.5 rounded-lg bg-gray-100 py-2 text-xs font-medium text-gray-600">
             查看完整时间线
             <ArrowLeft className="h-3 w-3 rotate-180" />
           </Link>
         </section>
       )}
 
       {/* 分类 Tabs */}
       <div className="mx-auto max-w-lg overflow-x-auto px-4 pt-4">
         <div className="flex items-center gap-2">
           {CATEGORY_TABS.map((tab) => {
             const isActive = activeCategory === tab.key;
             return (
               <button key={tab.key} onClick={() => setActiveCategory(tab.key)}
                 className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                   isActive ? "bg-violet-600 text-white" : "bg-white text-gray-600 shadow-sm hover:bg-gray-100"
                 }`}
               >
                 {tab.label}
               </button>
             );
           })}
         </div>
       </div>
 
       {/* 偶像专属时间线 */}
       <div className="mx-auto max-w-lg space-y-2.5 px-4 pb-24 pt-3">
         {filteredPosts.length === 0 ? (
           <p className="py-10 text-center text-sm text-gray-400">该分类下暂无动态</p>
         ) : (
           filteredPosts.map((post) => (
             <Link key={post.id} href={`/content/${post.id}`}>
               <ContentCard post={post} compact />
             </Link>
           ))
         )}
       </div>
     </div>
   );
 }
