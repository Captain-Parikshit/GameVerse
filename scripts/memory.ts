import {Match} from "../server/match";
import {games} from "../src/games/catalog";
const gc=globalThis.gc;if(!gc)throw Error("Run with --expose-gc");
const members=Array.from({length:12},(_,i)=>({id:String(i),name:"P"+i}));
function batch(){for(const g of games)for(let j=0;j<10;j++){const m=new Match(g.id,members);for(let i=0;i<200&&!m.finished;i++){for(const p of members)m.input(p.id,{x:1,y:0,fire:true});m.tick();if(i%2===0)JSON.stringify(m.state());}}}
batch();gc();const baseline=process.memoryUsage().heapUsed;for(let i=0;i<4;i++)batch();gc();const retained=process.memoryUsage().heapUsed-baseline;console.log(JSON.stringify({baseline,retained,rounds:600}));if(retained>16*1024*1024)throw Error("Retained heap exceeds 16 MiB budget");
