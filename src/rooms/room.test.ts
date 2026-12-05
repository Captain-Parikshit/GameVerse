import { describe, it, expect } from "vitest";
import { createRoom, joinRoom, canStart, roomCode } from "./room";
const player=(id:string,ready=true)=>({id,name:id,ready});
describe("private room domain",()=>{
 it("generates a six-character code",()=>expect(roomCode(()=>0)).toMatch(/^[A-Z2-9]{6}$/));
 it("creates a room with a host",()=>{const r=createRoom(player("host"),"ABC123");expect(r.hostId).toBe("host");expect(r.players).toHaveLength(1);});
 it("limits room capacity and rejects duplicates",()=>{let r=createRoom(player("0"));for(let i=1;i<12;i++)r=joinRoom(r,player(String(i)));expect(r.players).toHaveLength(12);expect(()=>joinRoom(r,player("12"))).toThrow("Room is full");expect(()=>joinRoom(createRoom(player("x")),player("x"))).toThrow("Already joined");});
 it("only starts when size is valid and all players are ready",()=>{const r={...joinRoom(createRoom(player("a")),player("b")) ,selectedGameId:"tank-wars"};expect(canStart(r)).toBe(true);expect(canStart({...r,players:[player("a",false),player("b")]})).toBe(false);expect(canStart({...r,selectedGameId:"invalid"})).toBe(false);});
});
