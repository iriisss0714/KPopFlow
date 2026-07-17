 "use client";
 
 import { useState, useEffect } from "react";
 
 type DataStatus = "loading" | "live" | "mock";
 
 export default function DataSourceBadge() {
   const [status, setStatus] = useState<DataStatus>("loading");
   const [expanded, setExpanded] = useState(false);
 
   useEffect(() => {
     fetch("/api/idols")
       .then((res) => res.json())
       .then((json) => {
         const hasReal = json.dataSourceStatus?.twitter === "configured"
           || json.dataSourceStatus?.instagram === "configured"
           || json.dataSourceStatus?.weibo === "configured";
         setStatus(hasReal ? "live" : "mock");
       })
       .catch(() => setStatus("mock"));
   }, []);
 
   if (status === "loading") return null;
 
   const isLive = status === "live";
 
   return (
     <div className="relative">
       <button
         onClick={() => setExpanded(!expanded)}
         className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${
           isLive ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
         }`}
       >
         <span className={`h-1.5 w-1.5 rounded-full ${isLive ? "bg-emerald-500" : "bg-amber-500"}`} />
         {isLive ? "Live" : "Mock"}
       </button>
 
       {expanded && (
         <div className="absolute right-0 top-full z-50 mt-1 w-56 rounded-lg border border-gray-100 bg-white p-3 shadow-lg">
           <p className="text-xs font-medium text-gray-800">
             {isLive ? "🟢 真实数据" : "🟠 模拟数据"}
           </p>
           <p className="mt-1 text-[11px] leading-relaxed text-gray-500">
             {isLive
               ? "已配置 API 密钥，数据来自真实社交平台"
               : "未配置 API 密钥，当前展示模拟数据。配置方式见 .env.local.example"}
           </p>
           {!isLive && (
             <a
               href="/api/idols"
               className="mt-2 inline-block text-[11px] text-violet-600 underline"
             >
               查看 API 状态 →
             </a>
           )}
         </div>
       )}
     </div>
   );
 }
