export const VIEW={w:1200,h:720};
export const FIELD={x:94,y:116,w:1012,h:506,goalDepth:36,goalWidth:152};
export const MATCH_SECONDS=150;
export const COLORS={cyan:'#34efff',magenta:'#ff3d9f',lime:'#baff3d',ink:'#050919',white:'#f5fbff'};
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export const toward=(a,b,s)=>{const d=Math.hypot(b.x-a.x,b.y-a.y)||1;return{x:(b.x-a.x)/d*s,y:(b.y-a.y)/d*s};};
