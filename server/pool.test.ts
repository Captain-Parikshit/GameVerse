import {describe,it,expect} from "vitest";
import {Match} from "./match";
describe("projectile recycling",()=>{it.each(["tank-wars","archer-duel","elemental-showdown","zombie-survival","bomb-arena"])("keeps active objects distinct in %s",game=>{const m=new Match(game,[{id:"a",name:"A"},{id:"b",name:"B"}]);for(let i=0;i<400&&!m.finished;i++){m.input("a",{x:0,y:0,fire:true});m.input("b",{x:0,y:0,fire:true});m.tick();expect(new Set(m.shots).size).toBe(m.shots.length);expect(new Set(m.bombs).size).toBe(m.bombs.length);for(const s of [...m.shots,...m.bombs])expect(s.ttl).toBeGreaterThan(0);}});});
