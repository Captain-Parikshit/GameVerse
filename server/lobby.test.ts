import {describe,it,expect} from "vitest";
import {LobbyStore} from "./lobby";
describe("LAN lobby",()=>{
 it("enforces capacity and unique membership",()=>{const s=new LobbyStore();const {r}=s.create("Host","h");for(let i=0;i<11;i++)s.join(r.code,"P"+i,"s"+i);expect(r.players.length).toBe(12);expect(()=>s.join(r.code,"extra","x")).toThrow("full");expect(()=>s.create("dup","h")).toThrow("Leave");});
 it("authorizes host selection and checks readiness",()=>{const s=new LobbyStore();const {r}=s.create("Host","h");s.join(r.code,"Friend","f");expect(()=>s.select("f","tank-wars")).toThrow("host");s.select("h","tank-wars");s.ready("h",true);s.ready("f",true);expect(s.publicState(r).canStart).toBe(true);s.select("h","draw-guess");expect(s.publicState(r).canStart).toBe(false);});
 it("resumes securely and expires disconnected hosts",()=>{let now=0;const s=new LobbyStore(100,()=>now);const {r,p}=s.create("Host","h");const f=s.join(r.code,"Friend","f").p;s.disconnect("h");expect(()=>s.resume(r.code,"bad","h2")).toThrow();s.resume(r.code,p.token,"h2");expect(s.publicState(r).players[0].connected).toBe(true);expect(JSON.stringify(s.publicState(r))).not.toContain(p.token);s.disconnect("h2");now=101;s.sweep();expect(r.hostId).toBe(f.id);});
});
