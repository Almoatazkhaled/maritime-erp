import React from 'react';import {useAuth} from './AuthContext';import type {Session} from './authService';import type {RecordRow} from './data';
export function allowed(user:Session|null,module:string,row?:RecordRow){return !!user&&(user.role==='admin'||(!['users','audit','settings'].includes(module)&&(!row||row.assignedTo===user.id)))}
export function usePermission(){const {user}=useAuth();return (module:string,row?:RecordRow)=>allowed(user,module,row)}
export function Can({module,row,children}:{module:string;row?:RecordRow;children:React.ReactNode}){return usePermission()(module,row)?<>{children}</>:null}
