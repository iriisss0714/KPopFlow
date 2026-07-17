 "use client";
 
 import { useState } from "react";
 import { ChevronDown, ChevronUp, ChevronRight, Sparkles } from "lucide-react";
 import Link from "next/link";
 import type { AISummary } from "@/data/types";
 import { formatRelativeTime } from "@/lib/utils";
 
 interface SummaryCardProps {
   summary: AISummary;
   compact?: boolean;
 }
 
 export default function SummaryCard({ summary, compact = false }: SummaryCardProps) {
   const [expanded, setExpanded] = useState(false);
   const confidenceColor =
     summary.confidence === "high"
       ? "bg-emerald-100 text-emerald-700"
       : summary.confidence === "mid"
         ? "bg-amber-100 text-amber-700"
         : "bg-gray-100 text-gray-600";
   const confidenceLabel =
     summary.confidence === "high" ? "高置信度" : summary.confidence === "mid" ? "中置信度" : "低置信度";
 
   const detailHref = summary.postIds.length > 0 ? `/content/${summary.postIds[0]}` : "#";
 
   return (
     <div className="rounded-xl border border-gray-100 bg-white p-3.5 shadow-sm transition-shadow hover:shadow-md">
       <div className="flex items-start justify-between gap-2">
         <div className="flex-1">
           <div className="mb-1.5 flex items-center gap-2">
             {summary.priorityScore >= 7 && (
               <span className="inline-flex items-center gap-0.5 rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-600">
                 <Sparkles className="h-3 w-3" />
                 重要
               </span>
             )}
             <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${confidenceColor}`}>
               {confidenceLabel}
             </span>
           </div>
           <h3 className="text-sm font-semibold text-gray-900">{summary.title}</h3>
         </div>
         <span className="shrink-0 text-[11px] text-gray-400">{formatRelativeTime(summary.timestamp)}</span>
       </div>
 
       {!compact && (
         <>
           <p className={`mt-1.5 text-sm leading-relaxed text-gray-600 ${expanded ? "" : "line-clamp-2"}`}>
             {summary.content}
           </p>
           {expanded && summary.backgroundContext && (
             <div className="mt-2 rounded-lg bg-violet-50 p-2.5">
               <p className="text-xs leading-relaxed text-violet-700">
                 <span className="font-semibold">背景：</span>
                 {summary.backgroundContext}
               </p>
             </div>
           )}
           <div className="mt-2 flex items-center justify-between">
             <span className="flex items-center gap-1 text-[11px] text-gray-400">
               📎 聚合自 {summary.relatedPostCount} 条帖文
             </span>
             <div className="flex items-center gap-2">
               <button
                 onClick={() => setExpanded(!expanded)}
                 className="flex items-center gap-0.5 text-xs font-medium text-violet-600 transition-colors hover:text-violet-700"
               >
                 {expanded ? "收起" : "展开"}
                 {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
               </button>
               <Link
                 href={detailHref}
                 className="flex items-center gap-0.5 text-xs font-medium text-violet-600 transition-colors hover:text-violet-700"
               >
                 查看详情
                 <ChevronRight className="h-3.5 w-3.5" />
               </Link>
             </div>
           </div>
         </>
       )}
     </div>
   );
 }
