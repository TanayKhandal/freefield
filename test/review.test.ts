import {test} from "node:test";
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {once} from "node:events";
import {randomBytes} from "node:crypto";
import {review} from "../server/review.ts";
import {Guard} from "../server/guard.ts";
test("client screening is isolated and restricted to approved samples",async()=>{
 const code=randomBytes(16).toString("hex");
 process.env.FREEFIELD_PASSCODE=randomBytes(16).toString("hex");
 process.env.KYNORA_CLIENT_PASSCODE=code;
 const srv=createServer(async(req,res)=>{await review(req,res,new URL(req.url!,"http://local"),process.cwd(),(_req,out)=>out.end("sample"));});
 srv.listen(0,"127.0.0.1");
 await once(srv,"listening");
 try{
 const addr=srv.address();if(!addr||typeof addr==="string")throw Error();
 const get=(suffix="",cookie="")=>fetch("http://127.0.0.1:"+addr.port+"/client"+suffix,{headers:{cookie}});
 const login=(key:string)=>fetch("http://127.0.0.1:"+addr.port+"/client",{method:"POST",redirect:"manual",body:new URLSearchParams({key})});
 assert.equal((await get()).status,401);
 assert.equal((await login("invalid")).status,401);
 const r=await login(code);assert.equal(r.status,303);
 const cookie=r.headers.get("set-cookie")!.split(";")[0];
 assert.ok(!cookie.includes(code));assert.equal(Guard.fromEnv("unused").admits(cookie),false);
 assert.equal((await get("",cookie)).status,200);
 assert.equal((await get("/video/full.mp4",cookie)).status,200);
 assert.equal((await get("/video/full.mp4")).status,401);
 assert.equal((await get("/api/history",cookie)).status,404);
 assert.equal((await get("/video/input-image.jpg",cookie)).status,404);
 assert.equal((await get("",cookie.replace(/=./,"=0"))).status,401);
 assert.match((await login("logout")).headers.get("set-cookie")!,/Max-Age=0/);
 } finally{srv.close();delete process.env.KYNORA_CLIENT_PASSCODE;delete process.env.FREEFIELD_PASSCODE}
});