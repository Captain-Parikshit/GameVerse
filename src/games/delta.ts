// Independent deltas relative to a reliable keyframe; skipped deltas do not affect decoding.
export type Delta<T>={base:number;changes:Partial<T>};
export function diff<T extends object>(base:T,next:T,id:number):Delta<T>{const changes:Partial<T>={};for(const k of Object.keys(next) as (keyof T)[])if(JSON.stringify(base[k])!==JSON.stringify(next[k]))changes[k]=next[k];return {base:id,changes};}
export function apply<T extends object>(base:T,id:number,d:Delta<T>):T|null{return d.base===id?{...base,...d.changes}:null;}
