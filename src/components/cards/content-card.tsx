 "use client";
 
 import { ExternalLink, Sparkles, MessageCircle } from "lucide-react";
 import type { Post } from "@/data/types";
 import { PLATFORM_META } from "@/data/types";
 import { formatRelativeTime, truncate } from "@/lib/utils";
 
 interface ContentCardProps {
   post: Post;
   compact?: boolean;
 }
 
 export default function ContentCard({ post, compact = false }: ContentCardProps) {
   const platform = PLATFORM_META[post.platform];
   const isHighPriority = post.priorityLabel === "high";
 
   return (
     <div
       className={`rounded-xl border bg-white shadow-sm transition-shadow hover:shadow-md ${
         isHighPriority ? "border-l-4 border-l-red-500" : "border-gray-100"
       }`}
     >
       <div className="p-3.5">
         {/* 头部: 平台 + 来源 + 时间 */}
         <div className="mb-2 flex items-center justify-between">
           <div className="flex items-center gap-2">
             <span
               className="flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold text-white"
               style={{ backgroundColor: platform.color }}
             >
               {post.platform === "x" ? "X" : post.platform === "instagram" ? "IG" : post.platform === "weibo" ? "W" : "T"}
             </span>
             <span className="text-xs font-medium text-gray-700">{post.sourceAccount}</span>
             {isHighPriority && (
               <span className="inline-flex items-center gap-0.5 rounded-full bg-red-50 px-1.5 py-0.5 text-[10px] font-semibold text-red-600">
                 <Sparkles className="h-2.5 w-2.5" />
                 Priority
               </span>
             )}
           </div>
           <span className="text-[11px] text-gray-400">{formatRelativeTime(post.timestamp)}</span>
         </div>
 
         {/* 内容 */}
         <p className={`text-sm leading-relaxed text-gray-700 ${compact ? "line-clamp-2" : ""}`}>
           {truncate(post.content, compact ? 120 : 280)}
         </p>
 
         {/* 图片预览 */}
         {post.images && post.images.length > 0 && (
           <div className="mt-2 flex gap-1.5">
             {post.images.slice(0, compact ? 2 : 4).map((img, i) => (
               <div key={i} className="h-16 w-16 overflow-hidden rounded-lg bg-gray-100 sm:h-20 sm:w-20">
                 <img src={img} alt="" className="h-full w-full object-cover" loading="lazy" />
               </div>
             ))}
             {post.images.length > 4 && (
               <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-500 sm:h-20 sm:w-20">
                 +{post.images.length - 4}
               </div>
             )}
           </div>
         )}
 
         {/* 原文（非中文时展示） */}
         {post.originalContent && post.language !== "zh" && (
           <details className="mt-2">
             <summary className="cursor-pointer text-xs text-gray-400 hover:text-gray-600">
               查看原文（{post.language === "ko" ? "韩文" : "英文"}）
             </summary>
             <p className="mt-1 text-xs leading-relaxed text-gray-500">{post.originalContent}</p>
           </details>
         )}
 
         {/* 底部操作 */}
         <div className="mt-2.5 flex items-center justify-between border-t border-gray-50 pt-2">
           {post.isClustered && post.clusterId && (
             <span className="flex items-center gap-1 text-[11px] text-gray-400">
               <MessageCircle className="h-3 w-3" />
               同事件多条帖文
             </span>
           )}
           <a
             href={post.url}
             target="_blank"
             rel="noopener noreferrer"
             className="ml-auto flex items-center gap-0.5 text-xs font-medium text-violet-600 transition-colors hover:text-violet-700"
           >
             跳转原文
             <ExternalLink className="h-3 w-3" />
           </a>
         </div>
       </div>
     </div>
   );
 }
