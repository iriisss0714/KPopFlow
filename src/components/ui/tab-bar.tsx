 "use client";
 
 import { House, Flame, Search, User } from "lucide-react";
 import { useRouter, usePathname } from "next/navigation";
 import { useAppState } from "@/context/app-context";
 import type { TabId } from "@/data/types";
 
 const TABS: { id: TabId; label: string; icon: typeof House; path: string }[] = [
   { id: "home", label: "首页", icon: House, path: "/" },
   { id: "trending", label: "热点", icon: Flame, path: "/trending" },
   { id: "search", label: "搜索", icon: Search, path: "/search" },
   { id: "profile", label: "我的", icon: User, path: "/settings" },
 ];
 
 export default function TabBar() {
   const router = useRouter();
   const pathname = usePathname();
   const { dispatch } = useAppState();
 
   return (
     <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-gray-100 bg-white/95 backdrop-blur-md safe-area-bottom">
       <div className="mx-auto flex max-w-lg items-center justify-around px-2 py-1.5">
         {TABS.map(({ id, label, icon: Icon, path }) => {
           const isActive = pathname === path;
           return (
             <button
               key={id}
               onClick={() => {
                 dispatch({ type: "SET_TAB", tab: id });
                 router.push(path);
               }}
               className={`flex flex-col items-center gap-0.5 px-4 py-1 transition-colors ${
                 isActive ? "text-violet-600" : "text-gray-400"
               }`}
             >
               <Icon className="h-5 w-5" strokeWidth={isActive ? 2.5 : 1.5} />
               <span className="text-[10px] font-medium">{label}</span>
             </button>
           );
         })}
       </div>
     </nav>
   );
 }
