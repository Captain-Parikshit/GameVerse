import {apply,type Delta} from "../src/games/delta";
import {it,expect} from "vitest";
import {io as client,type Socket} from "socket.io-client";
import {makeServer} from "./index";
import {games} from "../src/games/catalog";
const wait=(ms:number)=>new Promise(r=>setTimeout(r,ms));
async function eventually(fn:()=>boolean){for(let i=0;i<100;i++){if(fn())return;await wait(25);}throw Error("Condition timed out");}
async function fixture(n:number,run:(s:ReturnType<typeof makeServer>,clients:Socket[])=>Promise<void>,grace=100){const s=makeServer({grace});const sockets:Socket[]=[];await new Promise<void>(r=>s.http.listen(0,"127.0.0.1",r));try{const url="http://127.0.0.1:"+(s.http.address() as {port:number}).port;for(let i=0;i<n;i++)sockets.push(client(url,{autoConnect:false,reconnection:false,transports:["websocket"]}));await Promise.all(sockets.map(c=>new Promise<void>((r,j)=>{c.once("connect",r);c.once("connect_error",j);c.connect();})));await run(s,sockets);}finally{sockets.forEach(c=>c.disconnect());await new Promise<void>(r=>s.io.close(()=>r()));}}
const ack=async(c:Socket,event:string,data:unknown={})=>{await wait(85);return c.timeout(2000).emitWithAck(event,data);};
it("12 actual clients, capacity, invalid input, host migration and cleanup",()=>fixture(13,async(s,c)=>{const host=await ack(c[0],"room:create",{name:"Host"});expect(host.ok).toBe(true);const code=host.data.room.code;const joined=await Promise.all(c.slice(1,12).map((x,i)=>ack(x,"room:join",{code,name:"P"+i})));expect(joined.every(x=>x.ok)).toBe(true);expect((await ack(c[12],"room:join",{code,name:"Overflow"})).ok).toBe(false);expect((await ack(c[1],"room:select",{id:"color-panic"})).ok).toBe(false);expect((await ack(c[0],"room:select",{id:"color-panic"})).ok).toBe(true);expect((await ack(c[1],"room:ready",{ready:"yes"})).ok).toBe(false);await Promise.all(c.slice(0,12).map(x=>ack(x,"room:ready",{ready:true})));expect((await ack(c[0],"match:start")).ok).toBe(true);const m=s.matches.get(code)!;expect(m.players).toHaveLength(12);expect(JSON.stringify(m.state())).not.toContain("token");c[1].emit("match:input",{x:999,y:"bad",fire:"yes"});await eventually(()=>m.players[1].input.x===1);expect(m.players[1].input.y).toBe(0);expect(m.players[1].input.fire).toBe(false);c[0].disconnect();await eventually(()=>s.store.rooms.get(code)?.hostId===joined[0].data.id);c.slice(1).forEach(x=>x.disconnect());await eventually(()=>!s.store.rooms.has(code)&&!s.matches.has(code));}),15000);
it("reconnect restores identity and rejects invalid token",()=>fixture(3,async(s,c)=>{const a=await ack(c[0],"room:create",{name:"A"});const code=a.data.room.code;const b=await ack(c[1],"room:join",{code,name:"B"});expect((await ack(c[2],"room:resume",{code,token:"invalid"})).ok).toBe(false);c[1].disconnect();await eventually(()=>s.store.rooms.get(code)?.players[1]?.connected===false);const result=await ack(c[2],"room:resume",{code,token:b.data.token});expect(result.ok).toBe(true);expect(result.data.id).toBe(b.data.id);},5000),10000);
it("tournament progresses and rematches over sockets",()=>fixture(2,async(s,c)=>{const a=await ack(c[0],"room:create",{name:"A"});const code=a.data.room.code;await ack(c[1],"room:join",{code,name:"B"});await Promise.all(c.map(x=>ack(x,"room:ready",{ready:true})));expect((await ack(c[0],"tournament:start",{games:["tank-wars","bomb-arena"],shuffle:false})).ok).toBe(true);const t=s.tournaments.get(code)!;let m=s.matches.get(code)!;m.finished=true;m.winner=[a.data.id];await eventually(()=>t.nextAt>0);t.nextAt=Date.now()-1;await eventually(()=>t.round===1);m=s.matches.get(code)!;expect(m.game).toBe("bomb-arena");m.finished=true;m.winner=[a.data.id];await eventually(()=>t.finished);expect(t.scores[a.data.id]).toBe(20);expect((await ack(c[0],"tournament:rematch")).ok).toBe(true);expect(s.tournaments.get(code)!.scores[a.data.id]).toBe(0);}),10000);
it.each(games)("starts $id through real sockets",g=>fixture(g.minPlayers,async(s,c)=>{const a=await ack(c[0],"room:create",{name:"A"});const code=a.data.room.code;await Promise.all(c.slice(1).map((x,i)=>ack(x,"room:join",{code,name:"P"+i})));expect((await ack(c[0],"room:select",{id:g.id})).ok).toBe(true);await Promise.all(c.map(x=>ack(x,"room:ready",{ready:true})));const received=new Promise<any>(r=>c[1].once("match:state",r));expect((await ack(c[0],"match:start")).ok).toBe(true);expect((await received).game).toBe(g.id);expect(JSON.stringify(s.matches.get(code)!.state())).not.toContain("token");}),10000);

it("socket delta recovery after skipped updates and reconnect",()=>fixture(3,async(s,c)=>{
 const a=await ack(c[0],"room:create",{name:"A"}),code=a.data.room.code;
 const b=await ack(c[1],"room:join",{code,name:"B"});
 await ack(c[0],"room:select",{id:"typing-racer"});
 await Promise.all(c.slice(0,2).map(x=>ack(x,"room:ready",{ready:true})));
 type State=ReturnType<import("./match").Match["state"]>;
 let base:{id:number;state:State}|undefined,decoded:State|undefined,skipped=0,accepted=0;
 c[1].on("match:keyframe",f=>{base=f;});
 c[1].on("match:delta",(d:Delta<State>)=>{if(skipped++%2===0)return;if(base){const v=apply(base.state,base.id,d);if(v){decoded=v;accepted++;}}});
 expect((await ack(c[0],"match:start")).ok).toBe(true);
 await eventually(()=>accepted>=2);expect(decoded!.game).toBe("typing-racer");expect(decoded!.elapsed).toBeGreaterThan(0);
 c[1].disconnect();await eventually(()=>s.store.rooms.get(code)?.players[1]?.connected===false);
 let resumedBase:{id:number;state:State}|undefined,resumed:State|undefined;
 c[2].on("match:keyframe",f=>{resumedBase=f;});
 c[2].on("match:delta",(d:Delta<State>)=>{if(resumedBase)resumed=apply(resumedBase.state,resumedBase.id,d)??undefined;});
 const result=await ack(c[2],"room:resume",{code,token:b.data.token});expect(result.ok).toBe(true);expect(result.data.id).toBe(b.data.id);
 await eventually(()=>!!resumed);expect(resumed!.elapsed).toBeGreaterThanOrEqual(decoded!.elapsed);expect(resumed!.players.map(p=>p.id)).toContain(b.data.id);
},5000),15000);
