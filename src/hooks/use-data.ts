 "use client";
 
 import { useState, useEffect } from "react";
 
 interface APIResponse<T> {
   data: T[];
   source: string;
   fetchedAt: string;
 }
 
 interface UseDataResult<T> {
   data: T[];
   loading: boolean;
   error: string | null;
   source: string;
   isEmpty: boolean;
 }
 
 // ===== 通用的数据获取 Hook =====
 // 支持任何 API endpoint
 export function useData<T>(
   endpoint: string,
   params: Record<string, string> = {},
   enabled: boolean = true
 ): UseDataResult<T> {
   const [data, setData] = useState<T[]>([]);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState<string | null>(null);
   const [source, setSource] = useState("");
 
   useEffect(() => {
     if (!enabled) return;
 
     let cancelled = false;
 
     async function fetchData() {
       setLoading(true);
       setError(null);
 
       try {
         const query = new URLSearchParams(params).toString();
         const url = `/api/${endpoint}${query ? `?${query}` : ""}`;
         const res = await fetch(url);
 
         if (!res.ok) {
           throw new Error(`API ${res.status}: ${res.statusText}`);
         }
 
         const json: APIResponse<T> = await res.json();
         if (!cancelled) {
           setData(json.data || []);
           setSource(json.source || "");
         }
       } catch (err) {
         if (!cancelled) {
           setError(err instanceof Error ? err.message : "Unknown error");
         }
       } finally {
         if (!cancelled) setLoading(false);
       }
     }
 
     fetchData();
     return () => { cancelled = true; };
   }, [endpoint, JSON.stringify(params), enabled]);
 
   return {
     data,
     loading,
     error,
     source,
     isEmpty: !loading && data.length === 0 && !error,
   };
 }
