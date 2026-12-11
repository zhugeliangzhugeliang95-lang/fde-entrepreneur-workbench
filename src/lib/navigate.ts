export type Go=(tab:string,view?:string,id?:string)=>void;

const fieldSections:Record<string,string>={
  directory:"opportunities",points:"opportunities",trip:"opportunities",company:"opportunities",
  sources:"opportunities",share:"opportunities",methods:"learn",guide:"learn",story:"learn",write:"learn",mine:"me"
};
export const fieldSection=(hash:string)=>fieldSections[hash.replace(/^#/,"").split(/[/?]/)[0]] || "";
export const fieldUrl=(fragment:string)=>"/#"+fragment.replace(/^#/,"");
const libraryPaths:Record<string,string>={intel:"field-library",fieldkit:"visit-kit",recap:"visit-recap"};
export function deskHref(view:"intel"|"fieldkit"|"recap",params=new URLSearchParams()) {
  return "/#"+libraryPaths[view]+(params.size?"?"+params.toString():"");
}
export function deskRoute(hash:string){
  const [path,query=""]=hash.replace(/^#/,"").split("?");
  const view=Object.keys(libraryPaths).find(key=>libraryPaths[key]===path);
  return view?{tab:view==="recap"?"me":"learn",view,id:new URLSearchParams(query).get("id")||"",field:false}:null;
}
export function href(tab:string,view="",id="") {
  if(tab==="me"&&view==="recap")return deskHref("recap",new URLSearchParams(id?{id}:undefined));
  if(tab==="learn"&&(view==="intel"||view==="fieldkit"))return deskHref(view,new URLSearchParams(id?{id}:undefined));
  if(tab==="opportunities"&&view!=="orders"&&view!=="cases"){
    if(view==="zhuhai")return fieldUrl("directory?province=广东&city=珠海");
    return fieldUrl(id&&view!=="jobs"?"company/"+encodeURIComponent(id):["trip","points","mine","methods"].includes(view)?view:"directory");
  }
  if(tab==="opportunities"&&view==="cases")return fieldUrl(id?"guide/"+encodeURIComponent(id):"methods?kind=case");
  if(tab==="learn"&&(!view||view==="visit_method"))return fieldUrl(id?"guide/"+encodeURIComponent(id):view?"methods?kind=method":"methods");
  const p=new URLSearchParams();
  if(tab!=="home")p.set("tab",tab);
  if(view)p.set("view",view);
  if(id)p.set("id",id);
  return "/"+(p.size?"?"+p.toString():"");
}
export function navigate(url:string,replace=false) {
  const oldURL=location.href, dest=new URL(url,location.origin);
  if(dest.origin!==location.origin)return;
  const state=dest.hash&&fieldSection(location.hash)&&!replace?{atlasKnown:true,atlasBack:location.hash.slice(1)}:null;
  history[replace?"replaceState":"pushState"](state,"",dest);
  window.dispatchEvent(new Event("workbench:navigate"));
  if(new URL(oldURL).hash!==dest.hash)window.dispatchEvent(new HashChangeEvent("hashchange",{oldURL,newURL:dest.href}));
}
