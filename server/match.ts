export type Input={x:number;y:number;fire:boolean};
export type Fighter={id:string;name:string;x:number;y:number;dx:number;dy:number;hp:number;score:number;alive:boolean;trail:{x:number;y:number}[];cool:number;input:Input};
type Shot={owner:string;x:number;y:number;dx:number;dy:number;ttl:number};
type Bomb={owner:string;x:number;y:number;ttl:number};
export const WIDTH=800,HEIGHT=480;
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
const dist=(a:{x:number;y:number},b:{x:number;y:number})=>Math.hypot(a.x-b.x,a.y-b.y);
export class Match {
 players:Fighter[];shots:Shot[]=[];bombs:Bomb[]=[];food={x:400,y:240};blasts:{x:number;y:number;ttl:number}[]=[];elapsed=0;finished=false;winner:string[]=[];
 constructor(public game:string,members:{id:string;name:string}[],private random=Math.random){this.players=members.map((p,i)=>{const angle=i*2*Math.PI/members.length;return {...p,x:Math.round(400+Math.cos(angle)*280),y:Math.round(240+Math.sin(angle)*160),dx:Math.cos(angle+Math.PI),dy:Math.sin(angle+Math.PI),hp:game==="tank-wars"?3:1,score:0,alive:true,trail:[],cool:0,input:{x:0,y:0,fire:false}};});}
 input(id:string,data:unknown){const p=this.players.find(p=>p.id===id);if(!p||!data||typeof data!=="object")return;const d=data as Partial<Input>;const axis=(v:unknown)=>typeof v==="number"&&Number.isFinite(v)?clamp(v,-1,1):0;p.input={x:axis(d.x),y:axis(d.y),fire:d.fire===true};}
 damage(p:Fighter,owner:string){if(!p.alive)return;p.hp--;if(p.hp<=0){p.alive=false;const attacker=this.players.find(q=>q.id===owner);if(attacker&&attacker!==p)attacker.score+=100;}}
 tick(dt=.05){if(this.finished)return;this.elapsed+=dt;const snake=this.game==="neon-snake",tank=this.game==="tank-wars";for(const p of this.players){if(!p.alive)continue;p.cool=Math.max(0,p.cool-dt);const {x,y,fire}=p.input;const n=Math.hypot(x,y);if(n){const dx=x/n,dy=y/n;if(!snake||dx*p.dx+dy*p.dy>-.5){p.dx=dx;p.dy=dy;}}const speed=snake?125:tank?145:170;if(snake||n){p.x+=p.dx*speed*dt;p.y+=p.dy*speed*dt;}if(snake){if(p.x<8||p.x>WIDTH-8||p.y<8||p.y>HEIGHT-8){this.damage(p,p.id);continue;}p.trail.push({x:p.x,y:p.y});if(p.trail.length>30+p.score*2)p.trail.shift();if(dist(p,this.food)<18){p.score+=10;this.food={x:40+this.random()*720,y:40+this.random()*400};}}else{p.x=clamp(p.x,14,WIDTH-14);p.y=clamp(p.y,14,HEIGHT-14);if(fire&&p.cool===0){p.cool=tank?.45:1.5;if(tank)this.shots.push({owner:p.id,x:p.x+p.dx*20,y:p.y+p.dy*20,dx:p.dx,dy:p.dy,ttl:2});else this.bombs.push({owner:p.id,x:p.x,y:p.y,ttl:1.8});}}}
 if(snake){const hit=this.players.filter(p=>p.alive&&this.players.some(q=>q.trail.slice(0,q===p?-9:undefined).some(t=>dist(p,t)<10)||q!==p&&q.alive&&dist(p,q)<13));hit.forEach(p=>this.damage(p,p.id));}
 for(const s of this.shots){s.x+=s.dx*420*dt;s.y+=s.dy*420*dt;s.ttl-=dt;const target=this.players.find(p=>p.alive&&p.id!==s.owner&&dist(p,s)<19);if(target){this.damage(target,s.owner);s.ttl=0;}}this.shots=this.shots.filter(s=>s.ttl>0&&s.x>=0&&s.x<=WIDTH&&s.y>=0&&s.y<=HEIGHT);
 for(const b of this.bombs){b.ttl-=dt;if(b.ttl<=0){this.blasts.push({x:b.x,y:b.y,ttl:.35});for(const p of this.players)if(p.alive&&dist(p,b)<85)this.damage(p,b.owner);}}this.bombs=this.bombs.filter(b=>b.ttl>0);this.blasts=this.blasts.filter(b=>(b.ttl-=dt)>0);
 const alive=this.players.filter(p=>p.alive);if(alive.length<=1||this.elapsed>=90){this.finished=true;const candidates=alive.length?alive:this.players;const best=Math.max(...candidates.map(p=>p.score));this.winner=candidates.filter(p=>p.score===best).map(p=>p.id);}}
 state(){return {game:this.game,players:this.players.map(({input,cool,...p})=>p),shots:this.shots,bombs:this.bombs,blasts:this.blasts,food:this.food,elapsed:this.elapsed,finished:this.finished,winner:this.winner};}
}
