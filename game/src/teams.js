import { FIELD } from './config.js';

const left=[
  ['NOVA',1,.06,.50,'GK'],['RYDER',2,.22,.20,'LB'],['ECHO',4,.22,.80,'RB'],
  ['KAI',8,.40,.35,'CM'],['LUX',10,.44,.65,'CM'],['ZURI',7,.62,.20,'LW'],['ORION',9,.62,.52,'ST'],
];
const right=[
  ['VEX',1,.94,.50,'GK'],['FLINT',3,.78,.20,'LB'],['MIRA',5,.78,.80,'RB'],
  ['ION',6,.60,.35,'CM'],['SABLE',11,.56,.65,'CM'],['ROOK',7,.38,.80,'RW'],['AXEL',9,.38,.48,'ST'],
];

function player(raw,team,index){
  const [name,number,px,py,role]=raw;
  const x=FIELD.x+FIELD.w*px,y=FIELD.y+FIELD.h*py;
  return {name,number,role,team,index,x,y,homeX:x,homeY:y,vx:0,vy:0,stamina:100,hasBall:false,cooldown:0};
}
export function createTeams(){
  return [
    {name:'VOLT CITY',short:'VOLT',side:1,primary:'#25e8ff',dark:'#073b64',accent:'#d9ffff',players:left.map((p,i)=>player(p,0,i))},
    {name:'NIGHTFALL FC',short:'NIGHTFALL',side:-1,primary:'#ff3c9e',dark:'#61124a',accent:'#ffe1f1',players:right.map((p,i)=>player(p,1,i))},
  ];
}
export function resetTeams(teams){
  for(const team of teams)for(const p of team.players){p.x=p.homeX;p.y=p.homeY;p.vx=p.vy=0;p.hasBall=false;p.stamina=Math.max(65,p.stamina);p.cooldown=0;}
}
