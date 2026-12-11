"use client";
import {useCallback,useMemo,useSyncExternalStore} from "react";
const localEvent = "fde:fielddesk-updated";
function decode(raw:string|null):string[] {
  try {
    const list = JSON.parse(raw || "[]");
    return Array.isArray(list) ? list.filter((v):v is string=>typeof v==="string") : [];
  } catch {return [];}
}
function snapshot(key:string) {
  try {return localStorage.getItem(key);} catch {return null;}
}
const empty = ()=>null;
export function useFieldList(key:string) {
  const subscribe=useCallback((notify:()=>void)=>{
    const sync=(e:StorageEvent)=>{if(e.key===key||e.key===null)notify()};
    window.addEventListener("storage",sync);
    window.addEventListener(localEvent,notify);
    return ()=>{window.removeEventListener("storage",sync);window.removeEventListener(localEvent,notify)};
  },[key]);
  const read=useCallback(()=>snapshot(key),[key]);
  const raw=useSyncExternalStore(subscribe,read,empty);
  const values=useMemo(()=>decode(raw),[raw]);
  function update(edit:(items:string[])=>string[]) {
    try {
      localStorage.setItem(key,JSON.stringify(edit(decode(snapshot(key)))));
      window.dispatchEvent(new Event(localEvent));
      return true;
    } catch {return false;}
  }
  function toggle(value:string) {
    return update(items=>items.includes(value)?items.filter(x=>x!==value):[...items,value]);
  }
  return {values,update,toggle};
}
export const shelfKey=(owner:string)=>"fde.reading.v1."+(owner||"guest");
