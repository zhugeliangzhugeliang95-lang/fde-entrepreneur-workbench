import { spawn } from "node:child_process";
const supplied=process.argv.slice(2),args=[];
for(const a of supplied){if(a==="--strictPort")continue;args.push(a==="--host"?"--hostname":a);}
const child=spawn(process.execPath,["node_modules/next/dist/bin/next","dev",...args],{stdio:"inherit",env:process.env});
for(const signal of ["SIGINT","SIGTERM"])process.on(signal,()=>child.kill(signal));
child.on("exit",code=>process.exit(code??1));
