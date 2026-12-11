// Generate a transaction that imports the same public snapshot served by the directory.
import {readFileSync,readdirSync} from "node:fs";
import {join} from "node:path";
const dir="public/atlas/national";
const literal=value=>"'"+String(value??"").replaceAll("'","''")+"'";
const array=items=>"array["+items.map(literal).join(",")+"]::text[]";
console.log("begin;set local standard_conforming_strings=on;");
for(const file of readdirSync(dir).filter(f=>/^detail-[0-9]{2}-[a-f0-9]\.json$/.test(f))){
  const entries=Object.values(JSON.parse(readFileSync(join(dir,file),"utf8")));
  for(let i=0;i<entries.length;i+=400){
    const values=entries.slice(i,i+400).map(({card,rows=[]})=>"("+[
      ...[card.id,card.n,card.v,card.c,card.d,card.i].map(literal),array(card.t),Boolean(card.p),
      array([...new Set(rows.map(([source])=>source))]),card.a==="主体与门牌待核"
    ].join(",")+")");
    console.log("insert into public.fde_prospects(id,name,province,city,district,industry,tags,has_point,listed_sources,needs_review) values "+values.join(",")+" on conflict(id) do update set name=excluded.name,province=excluded.province,city=excluded.city,district=excluded.district,industry=excluded.industry,tags=excluded.tags,has_point=excluded.has_point,listed_sources=excluded.listed_sources,needs_review=excluded.needs_review;");
  }
}
console.log("commit;");
