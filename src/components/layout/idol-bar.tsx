 "use client";
 
 import { Plus } from "lucide-react";
 import { useAppState } from "@/context/app-context";
 
 export default function IdolBar() {
   const { state, dispatch } = useAppState();
 
   return (
     <div className="mx-auto max-w-lg overflow-x-auto px-4">
       <div className="flex items-center gap-3 pb-2">
         <button
           onClick={() => dispatch({ type: "SELECT_IDOL", idolId: null })}
           className={`flex shrink-0 flex-col items-center gap-1 transition-opacity ${
             state.selectedIdolId === null ? "opacity-100" : "opacity-60"
           }`}
         >
           <div
             className={`flex h-11 w-11 items-center justify-center rounded-full text-sm font-bold text-white ${
               state.selectedIdolId === null ? "ring-2 ring-violet-600 ring-offset-2" : "bg-gray-200"
             }`}
           >
             <span className="text-lg">⊞</span>
           </div>
           <span className="max-w-14 truncate text-center text-[11px] font-medium text-gray-600">
             全部
           </span>
         </button>
 
         {state.followingIdols.map((idol) => {
           const isSelected = state.selectedIdolId === idol.id;
           return (
             <button
               key={idol.id}
               onClick={() => dispatch({ type: "SELECT_IDOL", idolId: idol.id })}
               className={`flex shrink-0 flex-col items-center gap-1 transition-opacity ${
                 isSelected ? "opacity-100" : "opacity-60"
               }`}
             >
               <img
                 src={idol.avatar}
                 alt={idol.name}
                 className={`h-11 w-11 rounded-full object-cover ${
                   isSelected ? "ring-2 ring-violet-600 ring-offset-2" : ""
                 }`}
               />
               <span className="max-w-14 truncate text-center text-[11px] font-medium text-gray-600">
                 {idol.name}
               </span>
             </button>
           );
         })}
 
         <button className="flex shrink-0 flex-col items-center gap-1 opacity-50">
           <div className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-dashed border-gray-300">
             <Plus className="h-5 w-5 text-gray-400" />
           </div>
           <span className="max-w-14 truncate text-center text-[11px] font-medium text-gray-400">
             添加
           </span>
         </button>
       </div>
     </div>
   );
 }
