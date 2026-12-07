import { FIELD, clamp, distance, toward } from './config.js';
import { giveBall, goal } from './state.js';

export function releaseBall(state,p,vx,vy,lift=0){p.hasBall=false;state.ball.owner=null;state.ball.x=p.x+Math.sign(vx||1)*17;state.ball.y=p.y;state.ball.vx=vx;state.ball.vy=vy;state.ball.z=3;state.ball.vz=lift;state.lastTouch=p.team;}
export function passBall(state,p,target){const v=toward(p,target,410);releaseBall(state,p,v.x,v.y,45);}
export function shootBall(state,p,power,aimY){const side=state.teams[p.team].side;const target={x:side>0?FIELD.x+FIELD.w+45:FIELD.x-45,y:clamp(aimY,FIELD.y+FIELD.h/2-68,FIELD.y+FIELD.h/2+68)};const v=toward(p,target,520+power*260);releaseBall(state,p,v.x,v.y,140+power*210);state.shake=3+power*4;state.cameraPulse=1;}

function freeBall(state,dt){
  const b=state.ball;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.vz-=360*dt;b.vx*=Math.pow(.992,dt*60);b.vy*=Math.pow(.992,dt*60);b.spin+=dt*8;
  if(b.z<0){b.z=0;b.vz=Math.abs(b.vz)*.34;b.vx*=.9;b.vy*=.9;}
  state.trail.push({x:b.x,y:b.y-b.z*.18,z:b.z,life:.34});if(state.trail.length>30)state.trail.shift();
  const goalTop=FIELD.y+FIELD.h/2-FIELD.goalWidth/2,goalBottom=goalTop+FIELD.goalWidth;
  if(b.y>goalTop&&b.y<goalBottom&&b.z<80){if(b.x>FIELD.x+FIELD.w+12){goal(state,0);return;}if(b.x<FIELD.x-12){goal(state,1);return;}}
  if(b.y<FIELD.y+5||b.y>FIELD.y+FIELD.h-5){b.y=clamp(b.y,FIELD.y+5,FIELD.y+FIELD.h-5);b.vy*=-.72;}
  if(b.x<FIELD.x-45||b.x>FIELD.x+FIELD.w+45){b.x=clamp(b.x,FIELD.x-40,FIELD.x+FIELD.w+40);b.vx*=-.65;}
  let nearest=null,near=25;
  for(const team of state.teams)for(const p of team.players){const d=distance(p,b);if(d<near&&b.z<24&&p.cooldown<=0){nearest=p;near=d;}}
  if(nearest){
    if(nearest.role==='GK'&&Math.abs(b.vx)>330){b.vx=-b.vx*.55;b.vy+=(Math.random()-.5)*180;b.vz=110;nearest.cooldown=.6;state.message='SAVED!';state.messageSub=nearest.name;state.phaseTimer=.8;state.shake=5;return;}
    giveBall(state,nearest.team,nearest.index);nearest.cooldown=.25;
  }
}
function tackles(state){
  const owner=state.ball.owner;if(!owner)return;
  for(const p of state.teams[1-owner.team].players){
    if(distance(p,owner)<21&&p.cooldown<=0){const chance=.8;if(Math.random()<chance){owner.cooldown=.65;p.cooldown=.5;giveBall(state,p.team,p.index);state.message='TURNOVER';state.messageSub=`${p.name} WINS IT`;state.phaseTimer=.65;return;}}
  }
}
export function updatePhysics(state,dt){
  for(const team of state.teams)for(const p of team.players){p.x=clamp(p.x+p.vx*dt,FIELD.x+10,FIELD.x+FIELD.w-10);p.y=clamp(p.y+p.vy*dt,FIELD.y+10,FIELD.y+FIELD.h-10);p.cooldown=Math.max(0,p.cooldown-dt);p.stamina=clamp(p.stamina+(Math.hypot(p.vx,p.vy)>120?-.92:.48)*dt,0,100);}
  if(state.ball.owner){const p=state.ball.owner;state.ball.x=p.x+state.teams[p.team].side*15;state.ball.y=p.y;state.ball.z=0;tackles(state);}else freeBall(state,dt);
}
