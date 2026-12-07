import { FIELD, clamp, distance, toward } from './config.js';
import { passBall, shootBall } from './physics.js';

function nearestTo(team,target,skipRole=false){let best=null,d=1e9;for(const p of team.players){if(skipRole&&p.role==='GK')continue;const n=distance(p,target);if(n<d){best=p;d=n;}}return best;}
function steer(p,target,speed){const v=toward(p,target,speed);p.vx+=(v.x-p.vx)*.12;p.vy+=(v.y-p.vy)*.12;}
export function updateAI(state,dt){
  if(state.phase!=='playing')return;
  const ball=state.ball.owner||state.ball;
  for(let ti=0;ti<2;ti++){
    const team=state.teams[ti],opp=state.teams[1-ti];const chaser=nearestTo(team,ball,true);
    for(const p of team.players){
      if(ti===0&&p.index===state.selected)continue;
      if(p.hasBall){
        const goalX=team.side>0?FIELD.x+FIELD.w:FIELD.x;
        if(Math.abs(goalX-p.x)<240&&Math.abs(p.y-(FIELD.y+FIELD.h/2))<150){shootBall(state,p,.65+.25*Math.random(),FIELD.y+FIELD.h/2+(Math.random()-.5)*90);continue;}
        const options=team.players.filter(q=>q!==p&&team.side*(q.x-p.x)>20).sort((a,b)=>distance(a,{x:goalX,y:FIELD.y+FIELD.h/2})-distance(b,{x:goalX,y:FIELD.y+FIELD.h/2}));
        if(options[0]&&Math.random()<dt*.34){passBall(state,p,options[0]);continue;}
        steer(p,{x:p.x+team.side*80,y:FIELD.y+FIELD.h/2},128+p.stamina*.45);
      }else if(p.role==='GK'){
        const gx=team.side>0?FIELD.x+18:FIELD.x+FIELD.w-18;steer(p,{x:gx,y:clamp(ball.y,FIELD.y+FIELD.h/2-60,FIELD.y+FIELD.h/2+60)},100);
      }else if(team!==state.teams[state.possessing]&&p===chaser){steer(p,ball,172+p.stamina*.38);
      }else{
        const shift=(ball.x-(FIELD.x+FIELD.w/2))*.17;const support=team===state.teams[state.possessing]?team.side*52:-team.side*14;
        steer(p,{x:clamp(p.homeX+shift+support,FIELD.x+30,FIELD.x+FIELD.w-30),y:p.homeY+(ball.y-p.homeY)*.18},112+p.stamina*.18);
      }
    }
  }
}
