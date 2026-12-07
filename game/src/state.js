import { FIELD, MATCH_SECONDS } from './config.js';
import { createTeams, resetTeams } from './teams.js';

export function createState(){
  const state={teams:createTeams(),score:[0,0],time:MATCH_SECONDS,phase:'title',selected:4,possessing:0,goalTeam:0,message:'',messageSub:'',phaseTimer:0,shake:0,flash:0,shotPower:0,charging:false,lastTouch:0,crowd:0,particles:[],trail:[],cameraPulse:0,
    ball:{x:FIELD.x+FIELD.w/2,y:FIELD.y+FIELD.h/2,vx:0,vy:0,z:0,vz:0,owner:null,spin:0},
  };
  giveBall(state,0,4);
  return state;
}
export function giveBall(state,team,index){
  for(const t of state.teams)for(const p of t.players)p.hasBall=false;
  const p=state.teams[team].players[index];
  p.hasBall=true;state.ball.owner=p;state.possessing=team;state.lastTouch=team;
  state.ball.x=p.x+state.teams[team].side*15;state.ball.y=p.y;state.ball.vx=state.ball.vy=state.ball.z=state.ball.vz=0;
  if(team===0)state.selected=index;
}
export function kickoff(state,team=0){
  resetTeams(state.teams);state.phase='playing';state.message='KICK OFF';state.messageSub='CHASE THE LIGHT';state.phaseTimer=1.3;state.shotPower=0;state.charging=false;
  const a=state.teams[team].players[4],b=state.teams[team].players[6];
  a.x=FIELD.x+FIELD.w/2-state.teams[team].side*18;a.y=FIELD.y+FIELD.h/2;b.x=a.x-state.teams[team].side*44;b.y=a.y;
  giveBall(state,team,4);
}
export function newMatch(state){state.score=[0,0];state.time=MATCH_SECONDS;state.crowd=0;state.particles=[];kickoff(state,0);}
export function spawnBurst(state,x,y,color,count=48){
  for(let i=0;i<count;i++){const a=Math.random()*Math.PI*2,s=40+Math.random()*250;state.particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-80,life:.7+Math.random()*1.1,max:1.8,color,size:2+Math.random()*5});}
}
export function goal(state,team){
  if(state.phase==='goal')return;
  state.score[team]++;state.goalTeam=team;state.phase='goal';state.phaseTimer=3.5;state.message='GOAL!';state.messageSub=`${state.teams[team].name}  //  ${state.score[team]} – ${state.score[1-team]}`;state.crowd=1;state.shake=18;state.flash=1;
  const x=team===0?FIELD.x+FIELD.w-20:FIELD.x+20;spawnBurst(state,x,FIELD.y+FIELD.h/2,state.teams[team].primary,90);
  state.ball.owner=null;
}
export function endMatch(state){
  state.phase='ended';state.phaseTimer=0;state.ball.owner=null;state.charging=false;
  const d=state.score[0]-state.score[1];state.message=d===0?'ALL SQUARE':d>0?'VOLT CITY WINS':'NIGHTFALL WINS';state.messageSub=`FINAL  //  ${state.score[0]} – ${state.score[1]}`;state.crowd=.55;state.flash=.35;
}
