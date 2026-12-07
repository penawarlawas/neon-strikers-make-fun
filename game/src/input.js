export function createInput(canvas){
  const input={keys:new Set(),pressed:new Set(),pointer:{x:600,y:360,active:false}};
  addEventListener('keydown',e=>{if(!input.keys.has(e.code))input.pressed.add(e.code);input.keys.add(e.code);if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();});
  addEventListener('keyup',e=>input.keys.delete(e.code));
  const point=e=>{const r=canvas.getBoundingClientRect();input.pointer.x=(e.clientX-r.left)*canvas.width/r.width;input.pointer.y=(e.clientY-r.top)*canvas.height/r.height;input.pointer.active=true;};
  canvas.addEventListener('pointermove',point);canvas.addEventListener('pointerdown',e=>{point(e);input.pressed.add('Mouse0');canvas.focus();});
  return input;
}
export const down=(input,...codes)=>codes.some(c=>input.keys.has(c));
export const tap=(input,...codes)=>codes.some(c=>input.pressed.has(c));
export const flush=input=>input.pressed.clear();
