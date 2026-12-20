import {users,type User} from './mock/users';
export type Session=Omit<User,'password'>;
const key='maritime-auth-users-v2', session='maritime-session-v2';
export const listUsers=():User[]=>JSON.parse(localStorage.getItem(key)||'null')||users;
const save=(rows:User[])=>localStorage.setItem(key,JSON.stringify(rows));
const publicUser=({password,...u}:User):Session=>u;
export const current=()=>{const u=listUsers().find(u=>u.id===localStorage.getItem(session)&&u.active);return u?publicUser(u):null};
export function login(email:string,password:string){const u=listUsers().find(u=>u.active&&u.email.toLowerCase()===email.trim().toLowerCase()&&u.password===password);if(!u)throw Error('Invalid credentials');localStorage.setItem(session,u.id);return publicUser(u)}
export function logout(){localStorage.removeItem(session)}
export function changePassword(password:string){const u=current();if(!u||password.length<8)throw Error('Minimum 8 characters');save(listUsers().map(r=>r.id===u.id?{...r,password,mustChangePassword:false}:r));return current()!}
export function manageUser(input:Partial<User>,reset=false){if(current()?.role!=='admin')throw Error('Forbidden');const rows=listUsers();const old=rows.find(u=>u.id===input.id);if(old?.role==='admin')throw Error('Forbidden');const email=(input.email??old?.email??'').trim().toLowerCase();const name=(input.name??old?.name??'').trim();if(!name||!/^\S+@\S+\.\S+$/.test(email)||rows.some(u=>u.email.toLowerCase()===email&&u.id!==old?.id))throw Error('Invalid or duplicate email');const temporary=!old||reset?'Tmp!'+Array.from(crypto.getRandomValues(new Uint32Array(3)),x=>x.toString(36)).join(''):undefined;const u:User={id:old?.id??crypto.randomUUID(),name,email,role:'employee',active:input.active??old?.active??true,password:temporary??old!.password,mustChangePassword:!!temporary||!!old?.mustChangePassword};save([...rows.filter(r=>r.id!==u.id),u]);return temporary}
