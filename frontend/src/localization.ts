import i18n from './i18n';
import ar from './locales/ar.json';
import en from './locales/en.json';

const arabic=ar as Record<string,string>;
const english=en as Record<string,string>;
export const latinDigits=(text:string)=>text.replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)-(c.charCodeAt(0)>=1776?1776:1632)));
const normalizeKey=(text:string)=>latinDigits(text).normalize('NFKC').trim().replace(/\s+/g,' ').replace(/\s*·\s*/g,' · ').toLowerCase();
const keys=new Map(Object.keys(arabic).map(key=>[normalizeKey(key),key]));
export const isArabic=()=>i18n.resolvedLanguage==='ar'||i18n.language.startsWith('ar');
const lookup=(value:string)=>Object.hasOwn(arabic,value)?value:keys.get(normalizeKey(value));

/** Text is localized for presentation only. Unknown names, references and user input are preserved. */
export function localizeText(value:string):string {
 if(!value)return value;
 const key=lookup(value);
 if(key)return latinDigits((isArabic()?arabic:english)[key]??value);
 return latinDigits(value);
}
export function localizeValue(value:string):string {
 if(!value)return value;
 const direct=lookup(value);
 if(direct)return localizeText(direct);
 if(isArabic()){
   const route=value.split(/\s*(?:→|->|–|—)\s*/);
   if(route.length>1&&route.every(x=>lookup(x)))return route.map(localizeText).join(' ← ');
   const doc=value.match(/^(Bill of Lading|Cargo manifest|Arrival notice|Delivery order)\s+([\d٠-٩۰-۹]+)$/i);
   if(doc)return localizeText(doc[1])+' '+latinDigits(doc[2]);
   const berth=value.match(/^(Berth|Terminal|East)\s+([\d٠-٩۰-۹]+)$/i);
   if(berth)return localizeText(berth[1])+' '+latinDigits(berth[2]);
 }
 return latinDigits(value);
}
