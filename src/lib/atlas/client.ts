import {browserConnection} from "@/lib/browser-db";
export async function fieldFetch(url:string,init:RequestInit={}) {
  const {db:client}=await browserConnection();
  const session=client ? (await client.auth.getSession()).data.session : null;
  if(init.method!=="POST" && new URL(url,location.href).searchParams.get("view")==="session") {
    const accountKey=session ? Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode("workbench-atlas|"+session.user.id)))).slice(0,12).map(b=>b.toString(16).padStart(2,"0")).join("") : "";
    return Response.json({signedIn:!!session,accountKey});
  }
  const respond=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"private, no-store"}});
  const writing=init.method==="POST";
  if(writing&&!session)return respond({error:"请先登录工作台。"},401);
  if(!client)return respond({error:"此环境尚未连接走访账户数据库。"},503);
  const payload=writing?JSON.parse(String(init.body)):Object.fromEntries(new URL(url,location.href).searchParams);
  const {data,error,status}=await client.rpc("fde_atlas_request",{writing,payload});
  if(error)return respond({error:status===401?"登录已过期，请重新登录。":"走访数据暂时无法读取，请重试。"},status===401?401:503);
  return respond(data,data?.error?data.status||400:200);
}
export function loginHref(hash:string) {
  return "/?tab=me&returnAtlas="+encodeURIComponent(hash.replace(/^#/,""));
}
