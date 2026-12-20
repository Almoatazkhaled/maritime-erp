import React,{createContext,useContext,useState} from 'react';import * as service from './authService';import type {Session} from './authService';
const Context=createContext<{user:Session|null;login:(e:string,p:string)=>void;logout:()=>void;changePassword:(p:string)=>void}>(null!);
export function AuthProvider({children}:{children:React.ReactNode}){const [user,setUser]=useState(service.current);return <Context.Provider value={{user,login:(e,p)=>setUser(service.login(e,p)),logout:()=>{service.logout();setUser(null)},changePassword:p=>setUser(service.changePassword(p))}}>{children}</Context.Provider>}
export const useAuth=()=>useContext(Context);
