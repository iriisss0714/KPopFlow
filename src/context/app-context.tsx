 "use client";
 
 import { createContext, useContext, useReducer, type ReactNode } from "react";
 import type { AppState, TabId, Idol } from "@/data/types";
 import { INITIAL_APP_STATE } from "@/data/mock-data";
 
 type Action =
   | { type: "SET_TAB"; tab: TabId }
   | { type: "SELECT_IDOL"; idolId: string | null }
   | { type: "FOLLOW_IDOL"; idol: Idol }
   | { type: "UNFOLLOW_IDOL"; idolId: string }
   | { type: "SET_PREFERENCES"; preferences: Partial<AppState["preferences"]> };
 
 function appReducer(state: AppState, action: Action): AppState {
   switch (action.type) {
     case "SET_TAB":
       return { ...state, currentTab: action.tab };
     case "SELECT_IDOL":
       return { ...state, selectedIdolId: action.idolId };
     case "FOLLOW_IDOL": {
       const exists = state.followingIdols.find((i) => i.id === action.idol.id);
       if (exists) return state;
       return { ...state, followingIdols: [...state.followingIdols, { ...action.idol, isFollowing: true }] };
     }
     case "UNFOLLOW_IDOL":
       return { ...state, followingIdols: state.followingIdols.filter((i) => i.id !== action.idolId) };
     case "SET_PREFERENCES":
       return { ...state, preferences: { ...state.preferences, ...action.preferences } };
     default:
       return state;
   }
 }
 
 const AppContext = createContext<{ state: AppState; dispatch: React.Dispatch<Action> } | null>(null);
 
 export function AppProvider({ children }: { children: ReactNode }) {
   const [state, dispatch] = useReducer(appReducer, INITIAL_APP_STATE);
   return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>;
 }
 
 export function useAppState() {
   const ctx = useContext(AppContext);
   if (!ctx) throw new Error("useAppState must be used inside AppProvider");
   return ctx;
 }
