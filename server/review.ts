import { createHmac, timingSafeEqual } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import { join } from "node:path";
import { existsSync } from "node:fs";
import { DOOR_HTML } from "./guard.ts";

const reels = [
  ["video","Window light","Image to video","KYNORA Flow"],
  ["camera-moves","Camera studies","Camera movement","KYNORA Orbit"],
  ["video-t2v","From a prompt","Text to video","KYNORA Flow"],
  ["cinema-video","Look development","Cinema studio","KYNORA Cinema"],
  ["motion-transfer","Performance","Motion transfer","KYNORA Mimic"],
  ["upscale-video","Finishing","Video upscale","KYNORA Focus"],
];
const equal = (a:string,b:string) => Buffer.byteLength(a)===Buffer.byteLength(b) && timingSafeEqual(Buffer.from(a),Buffer.from(b));
function ticket(key:string, expiry:number) {
  return expiry+"."+createHmac("sha256",key).update("kynora-review/"+expiry).digest("hex");
}
export async function readCode(req:IncomingMessage) {
  if (!req.headers["content-type"]?.startsWith("application/x-www-form-urlencoded")) return "";
  let data = "";
  for await (const chunk of req) {
    data += chunk.toString();
    if (data.length>1024) return "";
  }
  return new URLSearchParams(data).get("key") ?? "";
}
export async function review(req:IncomingMessage,res:ServerResponse,url:URL,root:string,
  stream:(req:IncomingMessage,res:ServerResponse,path:string,cache:string)=>unknown) {
  res.setHeader("Cache-Control","private, no-store");
  res.setHeader("X-Robots-Tag","noindex, nofollow");
  res.setHeader("Referrer-Policy","no-referrer");
  res.setHeader("Content-Security-Policy","default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:; media-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");
  const key = process.env.KYNORA_CLIENT_PASSCODE;
  const owner = process.env.FREEFIELD_PASSCODE;
  const end = (status:number,html="")=>{res.writeHead(status,{"content-type":"text/html; charset=utf-8"});res.end(html)};
  if (!key || key.length<16 || !owner || key.trim().length<16 || key.trim()===owner.trim()) return end(404);
  const session = req.headers.cookie?.match(/(?:^|; *)kn_review=([\d]+\.[a-f0-9]{64})(?:;|$)/)?.[1] ?? "";
  const expiry = Number(session.split(".")[0]);
  const allowed = expiry>Date.now() && equal(session,ticket(key,expiry));
  if(req.method==="POST" && url.pathname==="/client"){
    const code=(await readCode(req)).trim();
    // This endpoint only issues a screening cookie, including for the studio owner.
    const clientMatch=equal(code,key.trim());
    const ownerMatch=equal(code,owner) && owner.trim().length>=16;
    const logout=code==="logout";
    if(clientMatch || ownerMatch || logout){
      res.writeHead(303,{location:"/client","set-cookie":"kn_review="+(logout?"":ticket(key,Date.now()+14400000))+"; Path=/client; Max-Age="+(logout?0:14400)+"; HttpOnly; SameSite=Strict; Secure"});
      return res.end();
    }
  } else if(req.method!=="GET" && req.method!=="HEAD")return end(405);
  if(!allowed || req.method==="POST") return end(401,DOOR_HTML.replace('method="get" action="/"','method="post" action="/client"')
    .replace('autocomplete="current-password"','autocomplete="off" autocapitalize="none" spellcheck="false"')
    .replace('>PASSCODE</label>','>CLIENT PASSCODE</label>')
    .replace("KYNORA — Private Studio","KYNORA — Client Screening")
    .replace("PRIVATE ACCESS","CLIENT SCREENING").replace("Enter studio","Screening room").replace("Open studio","Watch reel")
    .replace("Use your studio passcode to continue.",req.method==="POST"?"That code didn’t match. Paste the client passcode from your invitation.":"Use the client passcode shared with you to watch the reel."));
  const available=reels.filter(([id])=>existsSync(join(root,"web","examples",id,"full.mp4")));
  if(url.pathname!=="/client" && url.pathname!=="/client/"){
    for(const [id] of available)for(const name of ["poster.jpg","full.mp4"]){
      const path=join(root,"web","examples",id,name);
      if(url.pathname==="/client/"+id+"/"+name && existsSync(path))return stream(req,res,path,"private, no-store");
    }
    return end(404);
  }
  const selected=available.find(([id])=>id===url.searchParams.get("shot"))??available[0];
  if(!selected)return end(503,"Reel unavailable");
  const [id,title,kind,model]=selected;
  return end(200,`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>KYNORA — Screening room</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#0d0c0c;color:#fff8f3;font:15px system-ui}main{width:min(94%,1500px);margin:auto}
header,footer,.line{display:flex;align-items:center;justify-content:space-between;gap:14px}header,footer{padding:22px 0}header{border-bottom:1px solid #333}b{font:bold 25px Arial;letter-spacing:-1.6px}b:before{content:"◉ ";color:coral}small,em{color:#ff8553;font:11px monospace;letter-spacing:.1em}h1{font-size:clamp(34px,4vw,66px);font-weight:500;letter-spacing:-.065em;margin:0}p,footer{font-size:13px;color:#bbb4b0}section{display:grid;grid-template-columns:minmax(0,1fr) minmax(290px,26%);gap:24px;margin:28px 0}
video{display:block;width:100%;height:min(63vh,55vw);background:#050505;border-radius:12px;margin-top:16px}
nav{display:grid;align-content:start;gap:8px}a{display:flex;gap:12px;align-items:center;text-decoration:none;color:inherit;padding:9px;border:1px solid #292725;background:#171615;border-radius:10px}a:hover,a[aria-current=true]{border-color:coral;background:#271a14}img{width:32%;aspect-ratio:1.38;object-fit:cover;border-radius:6px}span{display:grid;gap:6px}button{background:transparent;color:inherit;border:1px solid #444;padding:9px 14px;border-radius:20px;cursor:pointer}footer{border-top:1px solid #333}article{min-width:0}
@media(max-width:820px){section{grid-template-columns:1fr}header small{display:none}video{height:49svh}img{max-width:104px}.line{align-items:flex-start;flex-direction:column;gap:4px}}
</style><main><header><b>KYNORA</b><small>PRIVATE SCREENING</small><form method="post" action="/client"><button name="key" value="logout">Sign out</button></form></header>
<section><article><div class="line"><h1>${title}</h1><em>${model}</em></div><video controls playsinline preload="metadata" poster="/client/${id}/poster.jpg" src="/client/${id}/full.mp4"></video><p>${kind} · Sample footage · Read-only preview</p></article><nav aria-label="Screening list">
${available.map(([key,name,label],i)=>`<a href="/client?shot=${key}" aria-current="${key===id}"><img alt="" src="/client/${key}/poster.jpg"><span><small>0${i+1} / ${label}</small>${name}</span></a>`).join("")}
</nav></section><footer>Motion studies · KYNORA<details><summary>Credits</summary>Sample footage from the Freefield lab. Workflows use LTX-2.5, Wan and other open models.</details></footer></main></html>`);
}