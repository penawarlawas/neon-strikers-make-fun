import { createState, newMatch, kickoff, goal, endMatch, giveBall } from './state.js';
import { createInput, down, tap, flush } from './input.js';
import { updateAI } from './ai.js';
import { updatePhysics, passBall, shootBall } from './physics.js';
import { FIELD, clamp, distance } from './config.js';
import { render } from './render.js';

const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d');
const state=createState(),input=createInput(canvas);let last=performance.now();
function closestMate(p){return state.teams[0].players.filter(q=>q!==p).sort((a,b)=>distance(a,input.pointer.active?input.pointer:p)-distance(b,input.pointer.active?input.pointer:p))[0];}
function controls(dt){
  if(tap(input,'Enter','Mouse0')&&(state.phase==='title'||state.phase==='ended'))newMatch(state);
  if(state.phase!=='playing')return;
  if(tap(input,'KeyQ')){const target=state.ball.owner?.team===0?state.ball.owner:state.teams[0].players.filter(p=>p.role!=='GK').sort((a,b)=>distance(a,state.ball)-distance(b,state.ball))[0];state.selected=target.index;}
  const p=state.teams[0].players[state.selected];let dx=(down(input,'KeyD','ArrowRight')?1:0)-(down(input,'KeyA','ArrowLeft')?1:0),dy=(down(input,'KeyS','ArrowDown')?1:0)-(down(input,'KeyW','ArrowUp')?1:0);const len=Math.hypot(dx,dy)||1,speed=(125+p.stamina*.75)*(down(input,'ShiftLeft')?1.18:1);p.vx+=(dx/len*speed-p.vx)*.24;p.vy+=(dy/len*speed-p.vy)*.24;if(!dx)p.vx*=.82;if(!dy)p.vy*=.82;
  if(p.hasBall&&tap(input,'KeyE'))passBall(state,p,closestMate(p));
  if(p.hasBall&&down(input,'Space')){state.charging=true;state.shotPower=clamp(state.shotPower+dt*.82,0,1);}
  if(state.charging&&!down(input,'Space')){if(p.hasBall)shootBall(state,p,state.shotPower,input.pointer.active?input.pointer.y:p.y);state.charging=false;state.shotPower=0;}
}
function update(dt){
  if(state.captureMode){flush(input);return;}
  controls(dt);if(state.phase==='playing'){updateAI(state,dt);updatePhysics(state,dt);state.time=Math.max(0,state.time-dt);if(state.time<=0)endMatch(state);}else if(state.phase==='goal'){updatePhysics(state,dt);state.phaseTimer-=dt;if(state.phaseTimer<=0)kickoff(state,1-state.goalTeam);}
  if(state.phaseTimer>0&&state.phase!=='goal')state.phaseTimer-=dt;
  for(const q of state.particles){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=180*dt;q.life-=dt;}state.particles=state.particles.filter(q=>q.life>0);for(const t of state.trail)t.life-=dt;state.trail=state.trail.filter(t=>t.life>0);
  state.shake=Math.max(0,state.shake-30*dt);state.flash=Math.max(0,state.flash-1.7*dt);state.crowd=Math.max(0,state.crowd-.08*dt);state.cameraPulse=Math.max(0,state.cameraPulse-2*dt);flush(input);
}
function frame(now){const dt=Math.min(.033,(now-last)/1000);last=now;update(dt);render(ctx,state,input);requestAnimationFrame(frame);}requestAnimationFrame(frame);document.body.classList.add('ready');canvas.focus();

window.neonDebug={
  state,
  kickoff:(team=0)=>kickoff(state,team),
  setScore:(a,b)=>{state.score=[clamp(+a||0,0,99),clamp(+b||0,0,99)];},
  setTime:seconds=>state.time=clamp(+seconds||0,0,5999),
  midfield:()=>{kickoff(state,0);state.time=96.4;state.score=[1,1];giveBall(state,0,4);},
  attack:()=>{kickoff(state,0);state.time=58.7;state.score=[2,1];const p=state.teams[0].players[6];p.x=FIELD.x+FIELD.w-270;p.y=FIELD.y+FIELD.h/2+38;giveBall(state,0,6);state.selected=6;state.shotPower=.82;state.charging=true;for(const q of state.teams[1].players){q.x=Math.max(q.x,FIELD.x+FIELD.w-310);}},
  shoot:()=>{const p=state.teams[0].players[state.selected];if(p.hasBall)shootBall(state,p,.92,FIELD.y+FIELD.h/2-25);},
  goal:(team=0)=>goal(state,team),
  end:()=>{state.score=[3,2];state.time=0;endMatch(state);},
};

const scene=new URLSearchParams(location.search).get('scene');
if(scene==='midfield'){window.neonDebug.midfield();state.phaseTimer=0;state.captureMode=true;}
if(scene==='attack'){
  window.neonDebug.attack();window.neonDebug.shoot();
  state.ball.x+=72;state.ball.y-=12;state.ball.z=72;state.shotPower=.88;state.charging=true;state.phaseTimer=0;state.captureMode=true;
}
if(scene==='goal'){state.score=[1,1];state.time=41.2;window.neonDebug.goal(0);}
if(scene==='final'){window.neonDebug.end();state.captureMode=true;}
