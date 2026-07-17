 "use client";
 
 import { useState } from "react";
 import { ArrowLeft, Share2, ExternalLink, Sparkles, ChevronDown, ChevronUp } from "lucide-react";
 import { useRouter, useParams } from "next/navigation";
 import { MOCK_POSTS, MOCK_SUMMARIES } from "@/data/mock-data";
 import { PLATFORM_META } from "@/data/types";
 import { formatRelativeTime, formatTime, truncate } from "@/lib/utils";
 import type { Post } from "@/data/types";
 
 function PlatformBadge({ platform }: { platform: Post["platform"] }) {
   const meta = PLATFORM_META[platform];
   return (
     <span
       className="flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold text-white"
       style={{ backgroundColor: meta.color }}
     >
       {platform === "x" ? "X" : platform === "instagram" ? "IG" : platform === "weibo" ? "W" : "T"}
     </span>
   );
 }
 
 export default function ContentDetailPage() {
   const router = useRouter();
   const params = useParams();
   const postId = params.id as string;
 
   const [expandedSummary, setExpandedSummary] = useState(false);
   const [expandedPosts, setExpandedPosts] = useState<Set<string>>(new Set());
 
   // 查找当前帖文
   const post = MOCK_POSTS.find((p) => p.id === postId);
   if (!post) {
     return (
       <div className="flex min-h-dvh items-center justify-center bg-gray-50">
         <div className="text-center">
           <p className="text-4xl">🔍</p>
           <p className="mt-2 text-sm text-gray-500">未找到该内容</p>
           <button onClick={() => router.back()} className="mt-4 text-sm text-violet-600 underline">返回</button>
         </div>
       </div>
     );
   }
 
   // 查找同聚类的帖文
   const clusterPosts = post.clusterId
     ? MOCK_POSTS.filter((p) => p.clusterId === post.clusterId).sort(
         (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
       )
     : [post];
 
   // 查找对应的 AI 摘要
   const summary = MOCK_SUMMARIES.find((s) => s.postIds.includes(postId));
 
   const confidenceColor =
     summary?.confidence === "high"
       ? "bg-emerald-100 text-emerald-700"
       : summary?.confidence === "mid"
         ? "bg-amber-100 text-amber-700"
         : "bg-gray-100 text-gray-600";
   const confidenceLabel =
     summary?.confidence === "high" ? "高置信度" : summary?.confidence === "mid" ? "中置信度" : "低置信度";
 
   const togglePost = (id: string) => {
     setExpandedPosts((prev) => {
       const next = new Set(prev);
       if (next.has(id)) next.delete(id);
       else next.add(id);
       return next;
     });
   };
 
   return (
     <div className="min-h-dvh bg-gray-50">
       {/* 导航栏 */}
       <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur-md">
         <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
           <button onClick={() => router.back()} className="flex items-center gap-1 text-sm text-gray-600">
             <ArrowLeft className="h-4 w-4" />
             返回
           </button>
           <h1 className="text-base font-semibold text-gray-900">内容详情</h1>
           <button className="flex items-center gap-1 text-sm text-violet-600">
             <Share2 className="h-4 w-4" />
             分享
           </button>
         </div>
       </header>
 
       <div className="mx-auto max-w-lg space-y-4 px-4 pt-4 pb-24">
         {/* AI 摘要区域 */}
         {summary && (
           <section className="rounded-xl border border-violet-100 bg-white p-4 shadow-sm">
             <div className="mb-2 flex items-center gap-2">
               <span className="flex items-center gap-1 text-xs font-semibold text-violet-600">
                 <Sparkles className="h-3.5 w-3.5" />
                 AI 摘要
               </span>
               <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${confidenceColor}`}>
                 {confidenceLabel}
               </span>
             </div>
             <h2 className="text-base font-bold text-gray-900">{summary.title}</h2>
             <p className={`mt-1.5 text-sm leading-relaxed text-gray-600 ${expandedSummary ? "" : "line-clamp-3"}`}>
               {summary.content}
             </p>
             {summary.backgroundContext && expandedSummary && (
               <div className="mt-3 rounded-lg bg-violet-50 p-3">
                 <p className="text-xs leading-relaxed text-violet-700">
                   <span className="font-semibold">背景信息：</span>
                   {summary.backgroundContext}
                 </p>
               </div>
             )}
             <button
               onClick={() => setExpandedSummary(!expandedSummary)}
               className="mt-2 flex items-center gap-0.5 text-xs font-medium text-violet-600"
             >
               {expandedSummary ? "收起" : "展开全部"}
               {expandedSummary ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
             </button>
           </section>
         )}
 
         {/* 帖文列表 */}
         <section>
           <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
             原始帖文（{clusterPosts.length} 条）
           </h3>
           <div className="space-y-3">
             {clusterPosts.map((p) => {
               const platform = PLATFORM_META[p.platform];
               const isExpanded = expandedPosts.has(p.id);
               return (
                 <div key={p.id} className="rounded-xl border border-gray-100 bg-white shadow-sm">
                   <div className="p-3.5">
                     {/* 帖文头部 */}
                     <div className="mb-2 flex items-center justify-between">
                       <div className="flex items-center gap-2">
                         <PlatformBadge platform={p.platform} />
                         <span className="text-xs font-medium text-gray-700">{p.sourceAccount}</span>
                         {p.priorityLabel === "high" && (
                           <span className="inline-flex items-center gap-0.5 rounded-full bg-red-50 px-1.5 py-0.5 text-[10px] font-semibold text-red-600">
                             <Sparkles className="h-2.5 w-2.5" /> Priority
                           </span>
                         )}
                       </div>
                       <span className="text-[11px] text-gray-400">{formatTime(p.timestamp)}</span>
                     </div>
 
                     {/* 帖文内容 */}
                     <p className={`text-sm leading-relaxed text-gray-700 ${isExpanded ? "" : "line-clamp-3"}`}>
                       {p.content}
                     </p>
 
                     {/* 原文（非中文） */}
                     {p.originalContent && p.language !== "zh" && (
                       <details className="mt-2">
                         <summary className="cursor-pointer text-xs text-gray-400 hover:text-gray-600">
                           查看原文（{p.language === "ko" ? "韩文" : "英文"}）
                         </summary>
                         <p className="mt-1 text-xs leading-relaxed text-gray-500">{p.originalContent}</p>
                       </details>
                     )}
 
                     {/* 图片 */}
                     {p.images && p.images.length > 0 && (
                       <div className="mt-2 flex flex-wrap gap-2">
                         {p.images.map((img, i) => (
                           <div key={i} className="h-24 w-24 overflow-hidden rounded-lg bg-gray-100 sm:h-28 sm:w-28">
                             <img src={img} alt="" className="h-full w-full object-cover" loading="lazy" />
                           </div>
                         ))}
                       </div>
                     )}
 
                     {/* 底部操作 */}
                     <div className="mt-3 flex items-center justify-between border-t border-gray-50 pt-2">
                       <button
                         onClick={() => togglePost(p.id)}
                         className="text-xs text-gray-400 hover:text-gray-600"
                       >
                         {isExpanded ? "收起" : "展开全文"}
                       </button>
                       <a
                         href={p.url}
                         target="_blank"
                         rel="noopener noreferrer"
                         className="flex items-center gap-0.5 text-xs font-medium text-violet-600"
                       >
                         跳转原文
                         <ExternalLink className="h-3 w-3" />
                       </a>
                     </div>
                   </div>
                 </div>
               );
             })}
           </div>
         </section>
       </div>
     </div>
   );
 }
