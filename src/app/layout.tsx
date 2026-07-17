 import type { Metadata } from "next";
 import "./globals.css";
 import { AppProvider } from "@/context/app-context";
 import TabBar from "@/components/ui/tab-bar";
 
 export const metadata: Metadata = {
   title: "KPopFlow - AI 跨平台粉丝信息中枢",
   description: "自动聚合 Instagram、X、微博等平台的偶像动态，AI 智能摘要，不错过任何一条重要信息。",
 };
 
 export default function RootLayout({ children }: { children: React.ReactNode }) {
   return (
     <html lang="zh-CN" className="h-full antialiased">
       <body className="min-h-dvh bg-gray-50">
         <AppProvider>
           <div className="mx-auto max-w-lg pb-20">{children}</div>
           <TabBar />
         </AppProvider>
       </body>
     </html>
   );
 }
