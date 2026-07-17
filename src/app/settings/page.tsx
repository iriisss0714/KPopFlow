 "use client";
 
 import { useState } from "react";
 import { ArrowLeft, ChevronRight, Bell, Globe, Moon, LogOut, Trash2, Download, Star, Info } from "lucide-react";
 import { useRouter } from "next/navigation";
 import Link from "next/link";
 import { useAppState } from "@/context/app-context";
 import { MOCK_IDOLS } from "@/data/mock-data";
 
 export default function SettingsPage() {
   const router = useRouter();
   const { state, dispatch } = useAppState();
   const [notificationsEnabled, setNotificationsEnabled] = useState(state.preferences.pushEnabled);
   const [contentPref, setContentPref] = useState(state.preferences.contentPreference);
 
   return (
     <div className="min-h-dvh bg-gray-50">
       {/* 导航栏 */}
       <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur-md">
         <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
           <button onClick={() => router.back()} className="flex items-center gap-1 text-sm text-gray-600">
             <ArrowLeft className="h-4 w-4" /> 返回
           </button>
           <h1 className="text-base font-semibold text-gray-900">我的</h1>
           <div className="w-12" />
         </div>
       </header>
 
       <div className="mx-auto max-w-lg space-y-4 px-4 pb-24 pt-4">
         {/* 用户信息 */}
         <section className="rounded-xl bg-white p-4 shadow-sm">
           <div className="flex items-center gap-3">
             <div className="flex h-12 w-12 items-center justify-center rounded-full bg-violet-100 text-sm font-bold text-violet-600">
               {state.phone.slice(0, 2)}
             </div>
             <div className="flex-1">
               <p className="text-sm font-semibold text-gray-900">KPopFlow 用户</p>
               <p className="text-xs text-gray-400">{state.phone}</p>
             </div>
             <ChevronRight className="h-4 w-4 text-gray-300" />
           </div>
         </section>
 
         {/* 我的关注 */}
         <section className="rounded-xl bg-white shadow-sm">
           <Link href="/" className="flex items-center justify-between px-4 py-3.5">
             <span className="flex items-center gap-2 text-sm text-gray-800">
               <Star className="h-4 w-4 text-amber-500" />
               我关注的偶像
               <span className="text-xs text-gray-400">({state.followingIdols.length})</span>
             </span>
             <ChevronRight className="h-4 w-4 text-gray-300" />
           </Link>
           <div className="flex flex-wrap gap-2 border-t border-gray-50 px-4 py-3">
             {state.followingIdols.map((idol) => (
               <Link key={idol.id} href={`/idol/${idol.id}`}
                 className="flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-200">
                 {idol.name}
               </Link>
             ))}
             <Link href="/search"
               className="flex items-center gap-1 rounded-full border border-dashed border-gray-300 px-3 py-1.5 text-xs text-gray-400 hover:border-gray-400">
               + 添加
             </Link>
           </div>
         </section>
 
         {/* 通知设置 */}
         <section className="rounded-xl bg-white shadow-sm">
           <div className="flex items-center justify-between px-4 py-3.5">
             <span className="flex items-center gap-2 text-sm text-gray-800">
               <Bell className="h-4 w-4 text-violet-500" />
               推送通知
             </span>
             <button
               onClick={() => {
                 setNotificationsEnabled(!notificationsEnabled);
                 dispatch({ type: "SET_PREFERENCES", preferences: { pushEnabled: !notificationsEnabled } });
               }}
               className={`relative h-6 w-11 rounded-full transition-colors ${notificationsEnabled ? "bg-violet-600" : "bg-gray-300"}`}
             >
               <span className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${notificationsEnabled ? "translate-x-5" : ""}`} />
             </button>
           </div>
           <div className="flex items-center justify-between border-t border-gray-50 px-4 py-3.5">
             <span className="flex items-center gap-2 text-sm text-gray-800">
               <Moon className="h-4 w-4 text-indigo-400" />
               免打扰时段
             </span>
             <span className="text-xs text-gray-400">23:00 - 07:00</span>
           </div>
         </section>
 
         {/* 偏好设置 */}
         <section className="rounded-xl bg-white shadow-sm">
           <div className="flex items-center justify-between px-4 py-3.5">
             <span className="flex items-center gap-2 text-sm text-gray-800">
               <Globe className="h-4 w-4 text-blue-500" />
               内容偏好
             </span>
             <select
               value={contentPref}
               onChange={(e) => {
                 const val = e.target.value as typeof contentPref;
                 setContentPref(val);
                 dispatch({ type: "SET_PREFERENCES", preferences: { contentPreference: val } });
               }}
               className="text-xs text-gray-500 bg-transparent border-none outline-none"
             >
               <option value="all">全部内容</option>
               <option value="comeback_first">回归预告优先</option>
               <option value="variety_first">综艺优先</option>
             </select>
           </div>
           <div className="flex items-center justify-between border-t border-gray-50 px-4 py-3.5">
             <span className="flex items-center gap-2 text-sm text-gray-800">
               <Info className="h-4 w-4 text-gray-400" />
               摘要语言
             </span>
             <span className="text-xs text-gray-400">中文</span>
           </div>
         </section>
 
         {/* 关于 */}
         <section className="rounded-xl bg-white shadow-sm">
           <div className="flex items-center justify-between px-4 py-3.5">
             <span className="text-sm text-gray-800">版本号</span>
             <span className="text-xs text-gray-400">v1.0.0</span>
           </div>
           <div className="flex items-center justify-between border-t border-gray-50 px-4 py-3.5">
             <span className="text-sm text-gray-800">意见反馈</span>
             <ChevronRight className="h-4 w-4 text-gray-300" />
           </div>
         </section>
 
         {/* 危险操作 */}
         <section className="rounded-xl border border-red-100 bg-white shadow-sm">
           <button className="flex w-full items-center justify-center gap-2 px-4 py-3.5 text-sm text-red-500">
             <LogOut className="h-4 w-4" />
             退出登录
           </button>
         </section>
 
         <p className="text-center text-[11px] text-gray-400">KPopFlow v1.0.0 · 用 AI 连接你的偶像</p>
       </div>
     </div>
   );
 }
