import { VIEW, FIELD, COLORS, clamp } from './config.js';

const TAU=Math.PI*2;
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);}
function text(c,s,x,y,size,align='left',color='#fff',weight=700){c.font=`${weight} ${size}px Inter,system-ui,sans-serif`;c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(s,x,y);}
function glow(c,color,blur=12){c.shadowColor=color;c.shadowBlur=blur;}
function stadium(c,state){
  const g=c.createLinearGradient(0,0,0,VIEW.h);g.addColorStop(0,'#080d22');g.addColorStop(.45,'#172649');g.addColorStop(1,'#050817');c.fillStyle=g;c.fillRect(0,0,VIEW.w,VIEW.h);
  c.fillStyle='#111a35';c.fillRect(0,66,VIEW.w,58);c.fillStyle='#080c1e';c.fillRect(0,82,VIEW.w,42);
  const colors=['#36eeff','#ff3e9e','#d7fbff','#6674a8'];for(let i=0;i<170;i++){const x=(i*83%1190)+5,y=72+(i*37%43);c.fillStyle=colors[(i+(state.crowd>.2?Math.floor(performance.now()/90):0))%colors.length];c.globalAlpha=.35+(i%5)*.1;c.fillRect(x,y-(state.crowd*(i%3)*4),3,3);}c.globalAlpha=1;
  c.fillStyle='#030611';c.fillRect(0,105,VIEW.w,14);for(let i=0;i<8;i++){const x=76+i*150;const rg=c.createRadialGradient(x,15,0,x,15,115);rg.addColorStop(0,'rgba(210,250,255,.33)');rg.addColorStop(1,'rgba(70,180,255,0)');c.fillStyle=rg;c.fillRect(x-115,0,230,170);c.fillStyle='#e8ffff';c.fillRect(x-13,13,26,3);}
}
function pitch(c){
  c.save();glow(c,'#19dce8',18);c.fillStyle='#11613e';c.strokeStyle='#3ef8dd';c.lineWidth=2;c.fillRect(FIELD.x,FIELD.y,FIELD.w,FIELD.h);c.strokeRect(FIELD.x,FIELD.y,FIELD.w,FIELD.h);c.restore();
  for(let i=0;i<10;i++){c.fillStyle=i%2?'rgba(6,39,31,.22)':'rgba(96,255,194,.045)';c.fillRect(FIELD.x+i*FIELD.w/10,FIELD.y,FIELD.w/10,FIELD.h);}
  c.strokeStyle='rgba(208,255,240,.72)';c.lineWidth=2;c.beginPath();c.moveTo(FIELD.x+FIELD.w/2,FIELD.y);c.lineTo(FIELD.x+FIELD.w/2,FIELD.y+FIELD.h);c.stroke();c.beginPath();c.arc(FIELD.x+FIELD.w/2,FIELD.y+FIELD.h/2,68,0,TAU);c.stroke();c.fillStyle='#ddfff4';c.beginPath();c.arc(FIELD.x+FIELD.w/2,FIELD.y+FIELD.h/2,3.5,0,TAU);c.fill();
  for(const side of [-1,1]){const x=side<0?FIELD.x:FIELD.x+FIELD.w,dir=side<0?1:-1;c.strokeRect(side<0?x:x-142,FIELD.y+FIELD.h/2-116,142,232);c.strokeRect(side<0?x:x-55,FIELD.y+FIELD.h/2-66,55,132);c.beginPath();c.arc(x+dir*99,FIELD.y+FIELD.h/2,3,0,TAU);c.fill();}
}
function goalNet(c,side){
  const line=side<0?FIELD.x:FIELD.x+FIELD.w,outer=line+side*FIELD.goalDepth,top=FIELD.y+FIELD.h/2-FIELD.goalWidth/2;c.save();glow(c,'#b6f9ff',8);c.strokeStyle='rgba(220,255,255,.82)';c.lineWidth=2;c.strokeRect(Math.min(line,outer),top,FIELD.goalDepth,FIELD.goalWidth);c.lineWidth=1;c.globalAlpha=.45;for(let y=top+12;y<top+FIELD.goalWidth;y+=12){c.beginPath();c.moveTo(Math.min(line,outer),y);c.lineTo(Math.max(line,outer),y);c.stroke();}for(let x=Math.min(line,outer)+9;x<Math.max(line,outer);x+=9){c.beginPath();c.moveTo(x,top);c.lineTo(x,top+FIELD.goalWidth);c.stroke();}c.restore();
}
function player(c,p,team,selected){
  c.save();c.translate(p.x,p.y);c.fillStyle='rgba(0,0,0,.36)';c.beginPath();c.ellipse(3,13,16,7,0,0,TAU);c.fill();if(selected){glow(c,COLORS.lime,18);c.strokeStyle=COLORS.lime;c.lineWidth=2;c.beginPath();c.arc(0,1,19,0,TAU);c.stroke();c.fillStyle=COLORS.lime;c.beginPath();c.moveTo(-6,-25);c.lineTo(6,-25);c.lineTo(0,-17);c.fill();}
  glow(c,team.primary,10);c.fillStyle=team.dark;c.strokeStyle=team.primary;c.lineWidth=3;c.beginPath();c.arc(0,0,13,0,TAU);c.fill();c.stroke();c.shadowBlur=0;if(p.hasBall){c.strokeStyle=COLORS.lime;c.lineWidth=2;c.setLineDash([3,4]);c.beginPath();c.arc(0,0,17,0,TAU);c.stroke();c.setLineDash([]);}c.fillStyle=team.primary;c.beginPath();c.arc(0,-2,8,0,TAU);c.fill();text(c,String(p.number),0,-1,9,'center',team.dark,900);c.restore();
  c.save();rr(c,p.x-28,p.y+18,56,14,4);c.fillStyle='rgba(3,7,17,.82)';c.fill();text(c,p.name,p.x,p.y+25,8,'center',team.accent,800);c.restore();
}
function ball(c,b,state){
  for(const t of state.trail){c.globalAlpha=clamp(t.life/.34,0,1)*.45;c.fillStyle=COLORS.lime;c.beginPath();c.arc(t.x,t.y,3+t.life*8,0,TAU);c.fill();}c.globalAlpha=1;
  const y=b.y-b.z*.23;c.fillStyle=`rgba(0,0,0,${.35-clamp(b.z/400,0,.25)})`;c.beginPath();c.ellipse(b.x,b.y+7,9+b.z*.018,4+b.z*.009,0,0,TAU);c.fill();c.save();glow(c,COLORS.lime,16);c.fillStyle='#f8ffdf';c.strokeStyle='#27380a';c.lineWidth=2;c.beginPath();c.arc(b.x,y,8,0,TAU);c.fill();c.stroke();c.fillStyle='#192600';c.beginPath();c.arc(b.x-2,y-2,2.6,0,TAU);c.fill();c.restore();
}
function scoreboard(c,state){
  c.save();rr(c,340,18,520,72,12);c.fillStyle='rgba(3,7,20,.94)';c.fill();c.strokeStyle='rgba(95,244,255,.28)';c.stroke();
  c.fillStyle=state.teams[0].primary;c.fillRect(340,18,7,72);c.fillStyle=state.teams[1].primary;c.fillRect(853,18,7,72);
  text(c,'VOLT CITY',365,42,14,'left',state.teams[0].primary,900);text(c,'NIGHTFALL FC',835,42,14,'right',state.teams[1].primary,900);text(c,`${state.score[0]}  –  ${state.score[1]}`,600,44,30,'center','#fff',900);
  const mins=Math.floor(state.time/60),secs=Math.floor(state.time%60).toString().padStart(2,'0');text(c,`${mins}:${secs}`,600,73,13,'center',COLORS.lime,900);text(c,'NEON LEAGUE  //  NIGHT MATCH',365,72,8,'left','#8da4c8',800);text(c,state.phase==='playing'?'LIVE':'MATCH',835,72,8,'right','#8da4c8',800);c.restore();
}
function aimLane(c,state){
  if(!state.charging)return;const p=state.teams[0].players[state.selected],tx=FIELD.x+FIELD.w+14,ty=FIELD.y+FIELD.h/2-25;c.save();c.strokeStyle=COLORS.lime;c.lineWidth=3;c.setLineDash([12,9]);glow(c,COLORS.lime,12);c.beginPath();c.moveTo(p.x+18,p.y);c.lineTo(tx,ty);c.stroke();c.setLineDash([]);c.fillStyle=COLORS.lime;c.beginPath();c.moveTo(tx,ty);c.lineTo(tx-18,ty-9);c.lineTo(tx-18,ty+9);c.fill();rr(c,p.x+30,p.y-42,140,24,6);c.fillStyle='rgba(4,9,20,.9)';c.fill();text(c,'AIM  //  RELEASE',p.x+100,p.y-30,9,'center',COLORS.lime,900);c.restore();
}
function lowerHUD(c,state){
  const p=state.teams[0].players[state.selected];c.save();rr(c,28,643,300,55,10);c.fillStyle='rgba(3,8,22,.92)';c.fill();c.strokeStyle='rgba(52,239,255,.35)';c.stroke();text(c,`#${p.number}`,48,665,17,'left',COLORS.cyan,900);text(c,p.name,88,661,14,'left','#fff',900);text(c,p.role,88,680,8,'left','#8195ba',900);text(c,'STAMINA',181,658,8,'left','#8fa4c5',800);c.fillStyle='#17243d';c.fillRect(181,668,125,8);const grad=c.createLinearGradient(181,0,306,0);grad.addColorStop(0,COLORS.lime);grad.addColorStop(1,COLORS.cyan);c.fillStyle=grad;c.fillRect(181,668,125*p.stamina/100,8);
  rr(c,860,643,312,55,10);c.fillStyle='rgba(3,8,22,.92)';c.fill();c.strokeStyle='rgba(255,61,159,.28)';c.stroke();text(c,'WASD',882,660,10,'left',COLORS.cyan,900);text(c,'MOVE',923,660,8,'left','#90a1bc');text(c,'Q',975,660,10,'left',COLORS.cyan,900);text(c,'SWITCH',991,660,8,'left','#90a1bc');text(c,'E',1051,660,10,'left',COLORS.cyan,900);text(c,'PASS',1067,660,8,'left','#90a1bc');text(c,'SPACE',882,681,10,'left',COLORS.lime,900);text(c,'HOLD TO SHOOT',930,681,8,'left','#e3edff');
  if(state.charging){text(c,'SHOT POWER',443,660,9,'left',COLORS.lime,900);c.fillStyle='#17243d';c.fillRect(443,674,315,10);const g=c.createLinearGradient(443,0,758,0);g.addColorStop(0,COLORS.cyan);g.addColorStop(.7,COLORS.lime);g.addColorStop(1,'#fff');c.fillStyle=g;c.fillRect(443,674,315*state.shotPower,10);c.strokeStyle='#dfff7b';c.strokeRect(443,674,315,10);}
  c.restore();
}
function centerMessage(c,state){
  if(state.phaseTimer<=0&&state.phase==='playing')return;c.save();const goal=state.phase==='goal';c.globalAlpha=goal?1:clamp(state.phaseTimer*1.5,0,1);if(goal){c.fillStyle='rgba(2,5,15,.28)';c.fillRect(0,0,VIEW.w,VIEW.h);}
  rr(c,370,286,460,114,16);c.fillStyle='rgba(4,8,23,.93)';c.fill();c.strokeStyle=goal?state.teams[state.goalTeam].primary:COLORS.cyan;c.lineWidth=2;glow(c,c.strokeStyle,20);c.stroke();c.shadowBlur=0;text(c,state.message,600,324,goal?48:30,'center',goal?COLORS.lime:'#fff',950);text(c,state.messageSub,600,370,13,'center',goal?state.teams[state.goalTeam].primary:'#9cb2d5',900);c.restore();
}
function overlay(c,state){
  if(state.phase==='title'){c.fillStyle='rgba(1,4,14,.62)';c.fillRect(0,0,VIEW.w,VIEW.h);c.save();glow(c,COLORS.cyan,30);text(c,'NEON',600,254,74,'center','#fff',950);glow(c,COLORS.magenta,30);text(c,'STRIKERS',600,325,74,'center',COLORS.magenta,950);c.restore();text(c,'OWN THE NIGHT. RULE THE PITCH.',600,382,14,'center',COLORS.cyan,900);rr(c,465,423,270,52,9);c.fillStyle=COLORS.lime;c.fill();text(c,'PRESS ENTER TO KICK OFF',600,449,13,'center','#101804',950);text(c,'Keyboard + mouse  //  2:30 night match',600,502,10,'center','#a4b5d1',700);}
  if(state.phase==='ended'){c.fillStyle='rgba(1,4,14,.72)';c.fillRect(0,0,VIEW.w,VIEW.h);rr(c,330,196,540,322,18);c.fillStyle='rgba(4,8,23,.96)';c.fill();c.strokeStyle=COLORS.cyan;c.lineWidth=2;c.stroke();text(c,'FULL TIME',600,238,12,'center',COLORS.lime,900);text(c,state.message,600,285,36,'center','#fff',950);text(c,`${state.teams[0].short}   ${state.score[0]}  –  ${state.score[1]}   NIGHTFALL`,600,348,27,'center',COLORS.cyan,900);c.strokeStyle='rgba(255,255,255,.15)';c.beginPath();c.moveTo(390,385);c.lineTo(810,385);c.stroke();text(c,'POSSESSION  53%  /  47%',600,414,10,'center','#9eb0cc',800);text(c,'SHOTS ON TARGET  7  /  5',600,439,10,'center','#9eb0cc',800);rr(c,475,465,250,36,8);c.fillStyle=COLORS.lime;c.fill();text(c,'ENTER  //  PLAY AGAIN',600,483,11,'center','#111903',950);}
}
export function render(c,state,input){
  c.clearRect(0,0,VIEW.w,VIEW.h);c.save();if(state.shake){c.translate((Math.random()-.5)*state.shake,(Math.random()-.5)*state.shake);}stadium(c,state);goalNet(c,-1);goalNet(c,1);pitch(c);goalNet(c,-1);goalNet(c,1);
  for(const team of state.teams)for(const p of team.players)player(c,p,team,p.team===0&&p.index===state.selected);ball(c,state.ball,state);aimLane(c,state);for(const p of state.particles){c.globalAlpha=clamp(p.life/p.max,0,1);c.fillStyle=p.color;c.fillRect(p.x,p.y,p.size,p.size);}c.globalAlpha=1;scoreboard(c,state);lowerHUD(c,state);centerMessage(c,state);overlay(c,state);if(state.flash){c.fillStyle=`rgba(255,255,255,${state.flash*.34})`;c.fillRect(0,0,VIEW.w,VIEW.h);}c.restore();
}
