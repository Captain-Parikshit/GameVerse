export type GameCategory = "Action" | "Racing" | "Party" | "Survival" | "Strategy" | "Sports" | "Co-op" | "Combat" | "Reaction";
export type GameDimension = "2D" | "3D";
export type GameDefinition = { id: string; name: string; icon: string; category: GameCategory; dimension: GameDimension; minPlayers: number; maxPlayers: number; description: string; gradient: string };
export const ROOM_CAPACITY = 12;
export const games: readonly GameDefinition[] = [
  {id:"tank-wars",name:"Tank Wars",icon:"💥",category:"Action",dimension:"2D",minPlayers:2,maxPlayers:8,description:"Dodge, blast and dominate the arena.",gradient:"orange"},
  {id:"neon-snake",name:"Neon Snake Battle",icon:"🐍",category:"Survival",dimension:"2D",minPlayers:2,maxPlayers:8,description:"Outlast your rivals with a neon trail.",gradient:"teal"},
  {id:"obstacle-rush",name:"Obstacle Rush",icon:"🏃",category:"Racing",dimension:"3D",minPlayers:2,maxPlayers:10,description:"Race across wild moving obstacles.",gradient:"pink"},
  {id:"bomb-arena",name:"Bomb Arena",icon:"💣",category:"Strategy",dimension:"2D",minPlayers:2,maxPlayers:8,description:"Explosive tactical party battles.",gradient:"purple"},
  {id:"draw-guess",name:"Draw & Guess",icon:"🎨",category:"Party",dimension:"2D",minPlayers:3,maxPlayers:12,description:"Sketch clues and guess with friends.",gradient:"blue"},
  {id:"typing-racer",name:"Typing Racer",icon:"⌨️",category:"Racing",dimension:"2D",minPlayers:2,maxPlayers:10,description:"Fast fingers win the race.",gradient:"orange"},
  {id:"sumo-smash",name:"Sumo Smash",icon:"🥊",category:"Action",dimension:"3D",minPlayers:2,maxPlayers:8,description:"Push your opponents off the platform.",gradient:"pink"},
  {id:"floor-lava",name:"Floor Is Lava",icon:"🌋",category:"Survival",dimension:"3D",minPlayers:2,maxPlayers:10,description:"Jump fast as the lava rises.",gradient:"orange"},
  {id:"blob-battle",name:"Blob Battle",icon:"🫧",category:"Survival",dimension:"2D",minPlayers:2,maxPlayers:12,description:"Grow bigger and avoid hungry blobs.",gradient:"teal"},
  {id:"mini-football",name:"Mini Football",icon:"⚽",category:"Sports",dimension:"2D",minPlayers:2,maxPlayers:8,description:"Tiny field. Massive goals.",gradient:"blue"},
  {id:"zombie-survival",name:"Zombie Survival",icon:"🧟",category:"Co-op",dimension:"2D",minPlayers:2,maxPlayers:6,description:"Team up against waves of zombies.",gradient:"teal"},
  {id:"elemental-showdown",name:"Elemental Showdown",icon:"⚡",category:"Combat",dimension:"3D",minPlayers:2,maxPlayers:8,description:"Unleash elemental powers in the arena.",gradient:"purple"},
  {id:"color-panic",name:"Color Panic",icon:"🌈",category:"Reaction",dimension:"3D",minPlayers:2,maxPlayers:12,description:"Find the right color before time runs out.",gradient:"pink"},
  {id:"kart-chaos",name:"Kart Chaos",icon:"🏎️",category:"Racing",dimension:"3D",minPlayers:2,maxPlayers:8,description:"Power-up fueled kart racing.",gradient:"blue"},
  {id:"archer-duel",name:"Archer Duel",icon:"🏹",category:"Combat",dimension:"2D",minPlayers:2,maxPlayers:6,description:"Aim, leap and land a perfect shot.",gradient:"purple"}
];
export function getGame(id: string): GameDefinition | undefined { return games.find(game=>game.id===id); }
export function supportsPartySize(id: string, count: number): boolean { const game=getGame(id); return !!game && Number.isInteger(count) && count>=game.minPlayers && count<=Math.min(game.maxPlayers,ROOM_CAPACITY); }
