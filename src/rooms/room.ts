import { ROOM_CAPACITY, getGame, supportsPartySize } from "../games/catalog";
export type Player = { id: string; name: string; ready: boolean };
export type Room = { code: string; hostId: string; players: Player[]; selectedGameId: string | null };
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function roomCode(random: () => number = Math.random): string {
  return Array.from({length: 6},()=>CODE_CHARS[Math.min(CODE_CHARS.length-1,Math.max(0,Math.floor(random()*CODE_CHARS.length)))]).join("");
}
export function createRoom(host: Player, code = roomCode()): Room { return {code,hostId:host.id,players:[host],selectedGameId:null}; }
export function joinRoom(room: Room, player: Player): Room {
  if (room.players.length>=ROOM_CAPACITY) throw new Error("Room is full");
  if(room.players.some(p=>p.id===player.id)) throw new Error("Already joined");
  return {...room,players:[...room.players,player]};
}
export function canStart(room: Room): boolean {
  const id=room.selectedGameId;
  return !!id && !!getGame(id) && supportsPartySize(id,room.players.length) && room.players.every(p=>p.ready);
}
