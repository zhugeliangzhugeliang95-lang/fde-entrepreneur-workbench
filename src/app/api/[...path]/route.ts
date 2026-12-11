import { handle, type Settings } from "@/server/api";
export const dynamic = "force-dynamic";
const route=(request:Request)=>handle(request,process.env as Settings);
export {route as GET,route as POST};
