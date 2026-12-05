export type Quality="low"|"medium"|"high";
export const presets={low:{scale:0.75,fps:30,particles:0},medium:{scale:1,fps:60,particles:8},high:{scale:1.5,fps:60,particles:16}} as const;
export function smooth(a:number,b:number,dt:number){return a+(b-a)*(1-Math.exp(-Math.max(0,dt)*18));}
export const threeGames=new Set(["obstacle-rush","sumo-smash","floor-lava","elemental-showdown","color-panic","kart-chaos"]);
