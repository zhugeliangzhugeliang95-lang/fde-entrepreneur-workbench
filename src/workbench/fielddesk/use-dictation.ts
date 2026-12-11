"use client";
import {useEffect,useRef,useState} from "react";

type Result={isFinal:boolean;0:{transcript:string}};
type Recognition={
  lang:string;continuous:boolean;interimResults:boolean;
  onresult:((e:{resultIndex:number;results:ArrayLike<Result>})=>void)|null;
  onerror:((e:{error:string})=>void)|null;onend:(()=>void)|null;
  start:()=>void;stop:()=>void;abort:()=>void;
};
type VoiceWindow=Window&{SpeechRecognition?:new()=>Recognition;webkitSpeechRecognition?:new()=>Recognition};
function engine(){const w=window as VoiceWindow;return w.SpeechRecognition||w.webkitSpeechRecognition}
export function useDictation(append:(text:string)=>void){
  const current=useRef<Recognition|null>(null);
  const [available,setAvailable]=useState(false),[recording,setRecording]=useState(false);
  const [interim,setInterim]=useState(""),[message,setMessage]=useState("");
  useEffect(()=>{
    setAvailable(!!engine());
    return ()=>{const r=current.current;current.current=null;if(r){r.onresult=null;r.onend=null;r.onerror=null;r.abort()}};
  },[]);
  function start(){
    const Engine=engine();if(!Engine||current.current)return;
    const r=new Engine();current.current=r;r.lang="zh-CN";r.continuous=true;r.interimResults=true;
    const seen=new Set<number>();
    r.onresult=e=>{
      if(current.current!==r)return;
      const words=[];
      for(let i=0;i<e.results.length;i++){
        const item=e.results[i];
        if(item.isFinal){if(!seen.has(i)){seen.add(i);append(item[0].transcript)}}
        else words.push(item[0].transcript);
      }
      setInterim(words.join(""));
    };
    r.onend=()=>{if(current.current===r){current.current=null;setRecording(false);setInterim("")}};
    r.onerror=e=>{if(current.current!==r)return;
      setMessage(e.error==="not-allowed"?"麦克风权限未开启，可直接打字或使用手机键盘的语音键。":e.error==="no-speech"?"没有识别到语音，可再试一次或直接输入。":"当前语音服务不可用，可直接输入。");};
    try{setMessage("");setRecording(true);r.start()}catch{current.current=null;setRecording(false);setMessage("无法启动麦克风，可直接输入。")}
  }
  function stop(){const r=current.current;if(r)r.stop()}
  return {available,recording,interim,message,start,stop};
}
