import express from "express";
import {createServer} from "node:http";
import {networkInterfaces} from "node:os";
import {resolve} from "node:path";
import {Server} from "socket.io";
import {LobbyStore} from "./lobby";
import {Match} from "./match";
export function lanAddresses(port:number){return [...new Set(Object.values(networkInterfaces()).flatMap(v=>v??[]).filter(v=>v.family==="IPv4"&&!v.internal&&/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.)/.test(v.address)).map(v=>"http://"+v.address+":"+port))];}
export function makeServer(){
 const app=express(),http=createServer(app),store=new LobbyStore();
 const io=new Server(http,{maxHttpBufferSize:8192,allowRequest:(req,cb)=>{const origin=req.headers.origin;try{cb(null,!origin||new URL(origin).host===req.headers.host);}catch{cb(null,false);}}});
 app.get("/api/lan",(_req,res)=>{const addr=http.address();res.json({addresses:lanAddresses(typeof addr==="object"&&addr?addr.port:3000)});});
 app.use(express.static(resolve("dist")));
 const matches=new Map<string,Match>();const announced=new WeakSet<Match>();
 const broadcast=(r:Parameters<typeof store.publicState>[0])=>io.to(r.code).emit("room:state",store.publicState(r));
 io.on("connection",socket=>{
  let last=0;const eventTimes=new Map<string,number>();const allowed=(event:string,ms:number)=>{const now=Date.now();if(now-(eventTimes.get(event)??0)<ms)return false;eventTimes.set(event,now);return true;};
  const handle=(event:string,fn:(data:any)=>unknown)=>socket.on(event,(data,ack)=>{if(typeof ack!=="function")return;try{const now=Date.now();if(now-last<80)throw Error("Please slow down");last=now;ack({ok:true,data:fn(data??{})});}catch(e){ack({ok:false,error:e instanceof Error?e.message:"Request failed"});}});
  const enter=({r,p}:ReturnType<typeof store.create>)=>{socket.join(r.code);broadcast(r);const m=matches.get(r.code);if(m&&m.players.some(q=>q.id===p.id)){socket.emit("match:state",m.state());if(m.drawer===p.id&&m.game==="draw-guess")socket.emit("match:word",m.word);}return {room:store.publicState(r),id:p.id,token:p.token};};
  handle("room:create",d=>enter(store.create(d.name,socket.id)));
  handle("room:join",d=>{if(typeof d.code==="string"){const m=matches.get(d.code.trim().toUpperCase());if(m&&!m.finished)throw Error("Match in progress");}return enter(store.join(d.code,d.name,socket.id));});
  handle("room:resume",d=>enter(store.resume(d.code,d.token,socket.id)));
  handle("room:ready",d=>{broadcast(store.ready(socket.id,d.ready));});
  handle("room:select",d=>{const {r}=store.find(socket.id);if(matches.has(r.code)&&!matches.get(r.code)!.finished)throw Error("Match in progress");broadcast(store.select(socket.id,d.id));});
  handle("match:start",()=>{const {r,p}=store.find(socket.id);if(r.hostId!==p.id)throw Error("Only host can start");if(!store.publicState(r).canStart)throw Error("Players not ready");if(!["tank-wars","neon-snake","bomb-arena","obstacle-rush","draw-guess","typing-racer","sumo-smash","floor-lava","blob-battle","mini-football","zombie-survival","elemental-showdown","color-panic","kart-chaos","archer-duel"].includes(r.selectedGameId??""))throw Error("Game not implemented");if(matches.has(r.code)&&!matches.get(r.code)!.finished)throw Error("Match already running");const m=new Match(r.selectedGameId!,r.players);matches.set(r.code,m);io.to(r.code).emit("match:state",m.state());if(m.game==="draw-guess")socket.emit("match:word",m.word);});
  socket.on("match:input",data=>{if(!allowed("input",15))return;try{const {r,p}=store.find(socket.id);matches.get(r.code)?.input(p.id,data);}catch{}});
  socket.on("match:draw",data=>{if(!allowed("draw",12))return;try{const {r,p}=store.find(socket.id);matches.get(r.code)?.draw(p.id,data);}catch{}});
  socket.on("match:answer",data=>{if(!allowed("answer",30))return;try{const {r,p}=store.find(socket.id);const m=matches.get(r.code);if(m&&!m.finished){m.answer(p.id,data);}}catch{}});
  handle("room:leave",()=>{const {r:old,p}=store.find(socket.id);matches.get(old.code)?.remove(p.id);const r=store.leave(socket.id);socket.leave(r.code);broadcast(r);});
  socket.on("disconnect",()=>{try{const {r,p}=store.find(socket.id);matches.get(r.code)?.input(p.id,{x:0,y:0,fire:false});}catch{}const r=store.disconnect(socket.id);if(r)broadcast(r);});
 });
 const gameTimer=setInterval(()=>{for(const [code,m] of matches){if(!store.rooms.has(code)){matches.delete(code);continue;}if(!announced.has(m)){const room=store.rooms.get(code)!;for(const p of m.players)if(!room.players.some(q=>q.id===p.id))m.remove(p.id);m.tick();if(m.finished)io.to(code).emit("match:state",m.state());else io.to(code).volatile.emit("match:state",m.state());if(m.finished){announced.add(m);room.players.forEach(p=>p.ready=false);broadcast(room);}}}},50);gameTimer.unref();http.on("close",()=>clearInterval(gameTimer));
 const timer=setInterval(()=>store.sweep().forEach(broadcast),1000);timer.unref();http.on("close",()=>clearInterval(timer));
 return {http,io,store};
}
if(process.argv[1]&&resolve(process.argv[1])===resolve(import.meta.filename??new URL(import.meta.url).pathname)){
 const port=Number(process.env.PORT??3000);const {http}=makeServer();http.listen(port,"0.0.0.0",()=>{console.log("GameVerse LAN: http://localhost:"+port);lanAddresses(port).forEach(a=>console.log("Share:",a));});
}
