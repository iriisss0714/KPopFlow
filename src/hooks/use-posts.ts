 "use client";
 
 import { useState, useEffect, useCallback } from "react";
 import type { Post } from "@/data/types";
 
 interface UsePostsOptions {
   idolId?: string;
   platform?: string;
   limit?: number;
   enabled?: boolean;
 }
 
 interface UsePostsResult {
   posts: Post[];
   loading: boolean;
   error: string | null;
   source: string;
   hasRealData: boolean;
   refetch: () => void;
 }
 
 export function usePosts(options: UsePostsOptions = {}): UsePostsResult {
   const { idolId, platform, limit = 20, enabled = true } = options;
   const [posts, setPosts] = useState<Post[]>([]);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState<string | null>(null);
   const [source, setSource] = useState<string>("");
   const [hasRealData, setHasRealData] = useState(false);
 
   const fetchPosts = useCallback(async () => {
     if (!enabled) return;
     setLoading(true);
     setError(null);
 
     try {
       const params = new URLSearchParams();
       if (idolId) params.set("idolId", idolId);
       if (platform && platform !== "all") params.set("platform", platform);
       params.set("limit", String(limit));
 
       const res = await fetch(`/api/posts?${params}`);
       if (!res.ok) throw new Error(`API error: ${res.status}`);
 
       const json = await res.json();
       setPosts(json.data || []);
       setSource(json.source || "unknown");
       setHasRealData(json.hasRealData || false);
     } catch (err) {
       setError(err instanceof Error ? err.message : "Failed to fetch posts");
     } finally {
       setLoading(false);
     }
   }, [idolId, platform, limit, enabled]);
 
   useEffect(() => {
     fetchPosts();
   }, [fetchPosts]);
 
   return { posts, loading, error, source, hasRealData, refetch: fetchPosts };
 }
