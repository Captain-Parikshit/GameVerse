import { describe, it, expect } from "vitest";
import { games, getGame, supportsPartySize, ROOM_CAPACITY } from "./catalog";
describe("15-game catalog",()=>{
  it("contains exactly 15 unique games",()=>{expect(games).toHaveLength(15);expect(new Set(games.map(g=>g.id)).size).toBe(15);});
  it("contains both 2D and 3D games",()=>{expect(new Set(games.map(g=>g.dimension))).toEqual(new Set(["2D","3D"]));});
  it("enforces valid player ranges",()=>{for(const game of games){expect(game.minPlayers).toBeGreaterThanOrEqual(2);expect(game.maxPlayers).toBeLessThanOrEqual(ROOM_CAPACITY);expect(game.maxPlayers).toBeGreaterThanOrEqual(game.minPlayers);}});
  it("rejects unsupported party sizes",()=>{expect(supportsPartySize("zombie-survival",7)).toBe(false);expect(supportsPartySize("zombie-survival",6)).toBe(true);expect(supportsPartySize("missing",2)).toBe(false);expect(getGame("tank-wars")?.name).toBe("Tank Wars");});
});
