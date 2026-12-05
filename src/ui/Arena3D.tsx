import {useEffect,useRef} from "react";
import * as T from "three";
import type {MatchState} from "./MatchView";
import {presets,smooth,type Quality} from "./graphics";
export default function Arena3D({state,quality,onFail}:{state:MatchState;quality:Quality;onFail:()=>void}){
 const host=useRef<HTMLDivElement>(null),latest=useRef(state);latest.current=state;
 useEffect(()=>{const el=host.current;if(!el)return;let renderer:T.WebGLRenderer;try{renderer=new T.WebGLRenderer({antialias:quality!=="low",powerPreference:"low-power"});}catch{onFail();return;}
 const scene=new T.Scene();scene.background=new T.Color("#101827");const camera=new T.PerspectiveCamera(48,800/480,1,2500);camera.position.set(0,780,610);camera.lookAt(0,0,0);scene.add(new T.HemisphereLight(0xffffff,0x475569,2));const light=new T.DirectionalLight(0xffffff,2);light.position.set(300,500,200);scene.add(light);
 const geometries=[new T.BoxGeometry(1,1,1),new T.CylinderGeometry(1,1,1,16),new T.SphereGeometry(1,12,8)];const mats=new Map<string,T.MeshLambertMaterial>();const meshes=new Map<string,T.Mesh>();const used=new Set<string>();const palette=["#5df2bd","#ff779f","#a78bfa","#fbbf24","#60a5fa","#fb923c","#f472b6","#e2e8f0"];
 function mesh(key:string,shape:number,color:string,x:number,z:number,w:number,h:number,d:number,y=h/2,interpolate=false){used.add(key);let material=mats.get(color);if(!material){material=new T.MeshLambertMaterial({color});mats.set(color,material);}let o=meshes.get(key);if(!o){o=new T.Mesh(geometries[shape],material);o.position.set(x-400,y,z-240);scene.add(o);meshes.set(key,o);}o.geometry=geometries[shape];o.material=material;o.scale.set(w,h,d);o.position.set(interpolate?smooth(o.position.x,x-400,dt):x-400,y,interpolate?smooth(o.position.z,z-240,dt):z-240);o.visible=true;return o;}
 let frame=0,last=0,dt=0;const resize=()=>{const w=Math.max(1,el.clientWidth);renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,presets[quality].scale));renderer.setSize(w,w*.6,false);};renderer.domElement.style.width="100%";renderer.domElement.style.display="block";el.appendChild(renderer.domElement);resize();const observer=new ResizeObserver(resize);observer.observe(el);
 const lost=(e:Event)=>{e.preventDefault();onFail();};renderer.domElement.addEventListener("webglcontextlost",lost);
 const draw=(now:number)=>{frame=requestAnimationFrame(draw);if(now-last<1000/presets[quality].fps-1)return;dt=Math.min(.1,(now-last)/1000);last=now;const s=latest.current;used.clear();mesh("base",0,s.game==="floor-lava"?"#b43b22":"#26364d",400,240,800,8,480,-5);
 if(s.game==="sumo-smash"||s.game==="floor-lava")mesh("safe",1,"#58758b",400,240,s.safeRadius,10,s.safeRadius,1);
 if(s.game==="color-panic")for(let x=0;x<4;x++)for(let z=0;z<4;z++)mesh("tile"+x+":"+z,0,["#b94363","#267dca","#269b69","#c99b27"][(x+z)%4],100+x*200,60+z*120,196,6,116,1);
 if(s.game==="kart-chaos")for(let i=0;i<48;i++){const a=i*Math.PI/24;const o=mesh("track"+i,0,"#68768a",400+280*Math.cos(a),240+150*Math.sin(a),45,4,65,0);o.rotation.y=-Math.atan2(150*Math.cos(a),-280*Math.sin(a));}
 if(s.game==="obstacle-rush"){mesh("finish",0,"#5df2bd",787,240,25,4,480,1);s.obstacles.forEach((p,i)=>mesh("wall"+i,0,"#ff779f",p.x,p.y,24,50,90));}
 s.players.forEach((p,i)=>{if(!p.alive)return;const kart=s.game==="kart-chaos";const o=mesh("player"+p.id,kart?0:1,palette[i%palette.length],p.x,p.y,kart?32:13,kart?15:30,kart?20:13,s.jumping.includes(p.id)?40:15,true);o.rotation.y=Math.atan2(p.dx,p.dy);mesh("head"+p.id,2,palette[i%palette.length],p.x,p.y,9,9,9,s.jumping.includes(p.id)?65:35,true);});s.shots.forEach((p,i)=>mesh("shot"+i,2,"#fff4ad",p.x,p.y,5,5,5,18));s.bombs.forEach((p,i)=>mesh("bomb"+i,2,"#fbbf24",p.x,p.y,12,12,12,12));for(const [key,o] of meshes)if(!used.has(key))o.visible=false;renderer.render(scene,camera);};frame=requestAnimationFrame(draw);
 return()=>{cancelAnimationFrame(frame);observer.disconnect();renderer.domElement.removeEventListener("webglcontextlost",lost);geometries.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());renderer.dispose();renderer.domElement.remove();};
 },[quality,state.game,onFail]);return <div ref={host} className="arena3d" aria-label="3D game arena"/>;
}
