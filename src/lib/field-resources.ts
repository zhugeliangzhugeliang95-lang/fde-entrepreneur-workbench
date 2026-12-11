import catalog from "@/data/public-catalog.json";
import findings from "@/data/field-resources.json";

export const formatNames = {wechat:"公众号",article:"文章",video:"视频",github:"GitHub"};
export type Format = keyof typeof formatNames;
export type Resource = {
  id:string;type:Format;title:string;publisher:string;url:string;
  topic:string;language:string;takeaway:string;access:string;
  keyword?:string;guideId?:string;originalUrl?:string;
};
export const newRecords = findings as Resource[];
export const existingReferences:Resource[] = catalog.assets.flatMap(asset => {
  if(asset.kind!=="github" || asset.level!=="free" || !asset.repo)return [];
  return [{
    id:"existing-"+asset.id,type:"github",title:asset.title,publisher:new URL(asset.repo).pathname.split("/")[1],
    url:asset.repo,language:"以原库为准",topic:"工程实施",takeaway:asset.summary,access:"配套工程工具",guideId:asset.id
  }];
});
export const resources = [...newRecords,...existingReferences];
export const topics = ["角色与交付","客户发现","试点验收","工程实施"];
export function resourceText(x:Resource){
  return [x.title,x.publisher,x.keyword,x.topic,x.takeaway,x.access,formatNames[x.type],x.url].join(" ").toLowerCase();
}
