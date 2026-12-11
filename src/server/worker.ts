import {handle,type Settings} from "./api";
import home from "../../.next/server/app/index.html";
import atlas from "../../.next/server/app/yuefang.html";
type Environment=Settings&{ASSETS?:{fetch(r:Request):Promise<Response>}};
export default {async fetch(request:Request,env:Environment) {
  const path=new URL(request.url).pathname;
  if(path.startsWith("/api/"))return handle(request,env);
  if(path==="/yuefang"||path==="/yuefang/")return new Response(atlas,{headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-cache"}});
  if(path==="/")return new Response(home,{headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-cache"}});
  return env.ASSETS?.fetch(request)??new Response("Not found",{status:404});
}};
