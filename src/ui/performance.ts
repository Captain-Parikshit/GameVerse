export function adaptiveQuality(fps:number,quality:"low"|"medium"|"high"){return fps<24?"low":fps<45&&quality==="high"?"medium":quality;}
export function fpsFromFrames(frames:number,ms:number){return ms>0?Math.round(frames*1000/ms):0;}
