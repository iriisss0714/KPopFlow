 "use client";
 
 import { Bell, Settings } from "lucide-react";
 import { useAppState } from "@/context/app-context";
 import DataSourceBadge from "./data-source-badge";
 
 interface NavBarProps {
   title?: string;
   showActions?: boolean;
 }
 
 export default function NavBar({ title = "KPopFlow", showActions = true }: NavBarProps) {
   const { state } = useAppState();
   const unreadCount = state.notifications.filter((n) => !n.read).length;
 
   return (
     <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md">
       <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
         <div className="flex items-center gap-2">
           <h1 className="text-xl font-bold tracking-tight text-gray-900">{title}</h1>
           <DataSourceBadge />
         </div>
         {showActions && (
           <div className="flex items-center gap-3">
             <button className="relative text-gray-500 transition-colors hover:text-gray-900">
               <Bell className="h-5 w-5" />
               {unreadCount > 0 && (
                 <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                   {unreadCount}
                 </span>
               )}
             </button>
             <button className="text-gray-500 transition-colors hover:text-gray-900">
               <Settings className="h-5 w-5" />
             </button>
           </div>
         )}
       </div>
     </header>
   );
 }
