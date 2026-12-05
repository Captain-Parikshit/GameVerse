import { randomBytes, randomInt, randomUUID } from "node:crypto";
import { games, ROOM_CAPACITY, supportsPartySize } from "../src/games/catalog";
type Member={id:string;name:string;ready:boolean;connected:boolean;token:string;socketId:string|null;expires:number};
type Lobby={code:string;hostId:string;players:Member[];selectedGameId:string|null};
const alphabet="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export class LobbyStore {
 rooms=new Map<string,Lobby>();
 constructor(private grace=60000,private now=Date.now){}
 private code(){let code:string;do{code=Array.from({length:6},()=>alphabet[randomInt(alphabet.length)]).join("");}while(this.rooms.has(code));return code;}
 private member(name:unknown,socketId:string):Member{if(typeof name!=="string"||!name.trim()||name.trim().length>20)throw Error("Enter a nickname of 1–20 characters");return {id:randomUUID(),name:name.trim(),ready:false,connected:true,token:randomBytes(32).toString("hex"),socketId,expires:0};}
 publicState(r:Lobby){return {code:r.code,hostId:r.hostId,selectedGameId:r.selectedGameId,players:r.players.map(({id,name,ready,connected})=>({id,name,ready,connected})),canStart:!!r.selectedGameId&&supportsPartySize(r.selectedGameId,r.players.length)&&r.players.every(p=>p.ready&&p.connected)};}
 find(socketId:string){for(const r of this.rooms.values()){const p=r.players.find(p=>p.socketId===socketId);if(p)return {r,p};}throw Error("Join a room first");}
 private ensureFree(socketId:string){for(const r of this.rooms.values())if(r.players.some(p=>p.socketId===socketId))throw Error("Leave your current room first");}
 create(name:unknown,socketId:string){this.ensureFree(socketId);const p=this.member(name,socketId),r:Lobby={code:this.code(),hostId:p.id,players:[p],selectedGameId:null};this.rooms.set(r.code,r);return {r,p};}
 join(code:unknown,name:unknown,socketId:string){this.ensureFree(socketId);const r=typeof code==="string"?this.rooms.get(code.trim().toUpperCase()):undefined;if(!r)throw Error("Room not found");if(r.players.length>=ROOM_CAPACITY)throw Error("Room is full");const p=this.member(name,socketId);r.players.push(p);return {r,p};}
 resume(code:unknown,token:unknown,socketId:string){this.ensureFree(socketId);const r=typeof code==="string"?this.rooms.get(code):undefined;const p=r?.players.find(p=>p.token===token&&!p.connected&&p.expires>this.now());if(!r||!p)throw Error("Session expired or already connected");p.connected=true;p.socketId=socketId;p.expires=0;return {r,p};}
 ready(socketId:string,value:unknown){const {r,p}=this.find(socketId);if(typeof value!=="boolean")throw Error("Invalid ready state");p.ready=value;return r;}
 select(socketId:string,id:unknown){const {r,p}=this.find(socketId);if(r.hostId!==p.id)throw Error("Only the host can select games");if(!games.some(g=>g.id===id))throw Error("Unknown game");r.selectedGameId=id as string;r.players.forEach(p=>p.ready=false);return r;}
 disconnect(socketId:string){try{const {r,p}=this.find(socketId);p.connected=false;p.ready=false;p.socketId=null;p.expires=this.now()+this.grace;return r;}catch{return undefined;}}
 leave(socketId:string){const {r,p}=this.find(socketId);r.players=r.players.filter(m=>m!==p);this.reconcile(r);return r;}
 private reconcile(r:Lobby){if(!r.players.length){this.rooms.delete(r.code);return;}if(!r.players.some(p=>p.id===r.hostId))r.hostId=(r.players.find(p=>p.connected)??r.players[0]).id;}
 sweep(){const changed:Lobby[]=[];for(const r of this.rooms.values()){const before=r.players.length;r.players=r.players.filter(p=>p.connected||p.expires>this.now());if(before!==r.players.length){this.reconcile(r);changed.push(r);}}return changed;}
}
