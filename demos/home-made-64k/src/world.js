// ---------- the world: palette, models, and one function per chapter (all times in bars) ----------
const BAR=SONG.BAR,
cWood=H(0xe6c898),cOsb=H(0xc79a5b),cSteel=H(0x9aa3ad),cDark=H(0x454c55),cTeal=H(0x2c7c84),cYel=H(0xf2b705),cOrg=H(0xe8641b),cRed=H(0xc8102e),
cWht=H(0xf2f0ea),cCon=H(0x8d8f8c),cBlk=H(0x101113),cGlass=H(0x1c2a36),cBrick=H(0xa0492f),cTrunk=H(0x5b4030),cGrass=H(0x4f9a35),
HX=[0xead28a,0x8fb4d6,0xe7a48e,0x9db59a,0xd9c7a8,0xaab0b6],cHouse=[...HX,0xff3d9a].map(H),cRoof=[H(0x4a4f57),H(0x6b4a3a)],cDoor=[0x9c2f2a,0x2b3f5c,0x2f5a3c].map(H),
cLeaf=[0x3f7f35,0x5a9a3a,0x2e6b3a,0xd08a2a].map(H),cCar=[cRed,cWht,cDark,cDoor[1],cSteel],
sc=(c,k)=>c.map(v=>v*k),
notes=[],note=(x,y,z,s,a=1,dx=70,dy=-60)=>a>0&&notes.push([...wp(x,y,z),s,a,dx,dy]);
let hud,dome;

// lighting presets
const inside=_=>{indoor=1;dome=dusk=0;sun=[.3,1,.45];sunC=[2.3,2.1,1.8];ambC=[.2,.26,.3];gndC=[.1,.09,.08];fogC=[.035,.05,.058];skyC=fogC;fogD=.005;expo=1;
 for(let i=0;i<60;i++)SP(tgt[0]+(hs(i)-.5)*foc*1.8,tgt[1]+((hs(i+.3)+secs*.012)%1-.35)*foc,tgt[2]+(hs(i+.6)-.5)*foc*1.8,foc*.007,[.45,.4,.3])},
outside=d=>{indoor=0;dome=1;dusk=d;sun=[.6,mix(.75,.09,d),.35];
 sunC=[mix(3.2,2.8,d),mix(3,1.3,d),mix(2.7,.5,d)].map(v=>v*(1-.55*ss(.75,1,d)));
 ambC=[mix(.35,.16,d),mix(.5,.17,d),mix(.75,.34,d)];gndC=[mix(.18,.07,d),mix(.17,.05,d),mix(.12,.06,d)];
 fogC=[mix(.62,.3,d),mix(.75,.2,d),mix(.9,.27,d)];skyC=[mix(.15,.07,d),mix(.38,.1,d),mix(.85,.3,d)];fogD=mix(.0011,.0008,d);expo=mix(.6,.85,d)},

// the factory hall: floor, walls with three doors to daylight, roof trusses, a grid of lamps with visible beams
hall=_=>{
 NB(60,-.5,-20,300,1,130,sc(cCon,.5),9);NB(60,19.5,-20,300,1,130,cDark);
 NB(60,9.5,-85,300,19,1,cTeal,18);NB(60,9.5,45,300,19,1,cTeal,18);NB(-90,9.5,-20,1,19,130,cTeal,18);NB(210,15,-20,1,10,130,cTeal,18);
 for(let k=0;k<2;k++){const x=-40+k*90+sin(secs*.15+k*2)*25;NB(x,13.9,-20,1.6,1.2,128,cYel,19);NB(x,13.1,-70+k*35,2.2,.9,2.2,cDark,3)}     // travelling cranes
 NB(60,1.4,-84.4,300,.5,.2,cYel);NB(60,1.4,44.4,300,.5,.2,cYel);
 for(const z of[26.5,-15,-45,-76.5])NB(210,5,z,1,10,z>0?37:z<-70?17:14,cTeal,18);
 NB(214,5,-30,.5,10,90,cWht,13.12);
 for(let x=-72;x<200;x+=24){NB(x+12,18,-20,.6,2,130,cDark);
  for(let z=-80;z<45;z+=20){NB(x,15.2,z,3.4,.3,1.2,cDark);NB(x,15,z,3,.06,.9,cWht,13.5);E(7,x,7.5,z,13,15,13,[.2,.18,.13])}}
 for(let x=-84;x<210;x+=24)for(const z of[-75,-45,-15,22])B(x,9.5,z,.7,19,.7,cTeal);
 for(const z of[-8,-38,22])C(60,16.6,z,300,1.1,1.1,cSteel,3,1);
 for(let x=-80;x<200;x+=14)B(x,1.3,-81,8,2.6,2.2,x%28?cWood:cOsb,x%28?1:2);
 for(let k=0;k<2;k++)fork(-70+(secs*5+k*135)%270,-10,PI/2,k),fork(200-(secs*5+k*135+60)%270,-12.6,-PI/2,1-k)},
// a forklift carrying a pack of studs or board
fork=(x,z,a,k)=>G(x,0,z,a,_=>{B(0,.75,0,1.2,.9,2,cYel,19);B(0,1.95,.1,1.1,.08,1.3,cDark);
 for(const i of[-1,1])B(i*.5,1.4,.7,.08,1.1,.08,cDark),B(i*.5,1.4,-.5,.08,1.1,.08,cDark),B(i*.35,1.8,1.15,.1,3.2,.12,cDark),B(i*.3,.9,1.75,.12,.06,1.1,cSteel,3),
  C(i*.6,.3,.6,.25,.6,.6,cBlk,0,1),C(i*.6,.3,-.6,.25,.6,.6,cBlk,0,1);
 B(0,1.25,1.8,1.3,.6,1.2,k?cOsb:cWood,k?2:1);Q(0,2.1,.1,.2,.2,.2,cOrg,13.2+.2*sin(secs*9))}),

// a two-link robot arm reaching from its base to a target
arm=(bx,by,bz,tx,ty,tz,L)=>{const hb=L*.21,dx=tx-bx,dy=ty-by-hb,dz=tz-bz,h=hypot(dx,dz),d=min(hypot(h,dy),L*1.99),b=Math.acos(d/2/L);
 G(bx,by,bz,atan2(dx,dz),_=>{C(0,hb/2,0,L*.45,hb,L*.45,cDark,3);tr(0,hb,0);rx(-atan2(dy,h)-b);Q(0,0,0,L*.2,L*.2,L*.2,cDark,3);B(0,0,L/2,L*.11,L*.13,L,cOrg,19);
  tr(0,0,L);rx(2*b);Q(0,0,0,L*.17,L*.17,L*.17,cDark,3);B(0,0,L/2,L*.09,L*.1,L,cOrg,19);C(0,0,L,L*.06,L*.06,L*.12,cSteel,3,2)})},

// height above its seat of a part that lands at u=k
drp=(u,k,h=9)=>{const e=cl((u-k)/.6+1);return h*(1-e)*(1-e)},

// the house. u is its age on the assembly line in bars (16 and up: finished). lod 2 adds crane cables,
// 1 is the full model, 0 a five-box stand-in, -1 the three-box one for the horizon
house=(u,ci,s,lit=0,lod=1)=>{
 const col=cHouse[ci],rf=cRoof[ci&1],dc=cDoor[ci%3],sm=5+cl((u-6)/1.5,0,.99),gl=6+lit,
 part=(k,f,x,z,w,h)=>{if(u>k-.6){const d=drp(u,k,h);push();tr(0,d,0);f();
  if(lod>1&&d>.03&&w)for(const i of[-1,1])C(x+i*w/3,7.6,z,.05,9,.05,cDark);
  pop();
  if(lod>1&&w&&u>k&&u<k+.4)for(const i of[-1,1])SP(x+i*w/3,.6,z,1.5+(u-k)*6,sc([.3,.27,.22],1-(u-k)/.4),.4-(u-k))}},
 win=(x,z,a,w=1.3,sh,y=1.8)=>G(x,y,z,a,_=>{B(0,0,.02,w+.24,1.54,.1,cWht);B(0,0,.05,w,1.3,.08,cGlass,gl);
  if(sh)for(const i of[-1,1]){const k=ss(0,.12,u-14.5-sh-(i+1)/8);k>0&&B(i*(w/2+.3),0,.06,.36*k,1.4*k,.06,dc)}}),
 roof=(w,hw,rise,y)=>{const an=atan2(rise,hw);
  for(const i of[-1,1]){G(0,y+rise/2-.06,i*(hw/2+.21),0,_=>{rx(i*an);B(0,0,0,w+.9,.14,hypot(rise,hw)+.5,rf,sm)});P(i*(w/2-.05),y+rise*.46,0,.2,rise*.92,hw*2-.1,col,4)}
  B(0,y+rise+.1,0,w+.9,.1,.34,cDark);for(const i of[-1,1])B(0,y-.08,i*(hw+.44),w+.9,.2,.06,cWht)};
 if(lod<1){B(0,1.5,0,10,3,7,col,4);P(0,4.15,0,10.8,2.3,8,rf,5.99);B(0,1.75,0,7,1.2,7.16,cGlass,gl);
  lod||(B(s*7.6,1.5,1.3,5.2,3,6.6,col,4),G(s*7.6,3.8,1.3,PI/2,_=>P(0,0,0,7.4,1.6,6,rf,5.99)));return}
 B(0,.15,0,10.1,.3,7.1,cCon);B(s*7.6,.1,1.3,5.3,.2,6.7,cCon);
 part(1,_=>{B(0,1.65,-3.4,10,2.7,.2,col,4);win(-2.8,-3.5,PI);win(2.6,-3.5,PI)},0,-3.4,10);
 part(1.25,_=>{B(-4.9,1.65,0,.2,2.7,6.6,col,4);s>0&&win(-5,0,-PI/2)},-4.9,0,.3);
 part(1.5,_=>{B(4.9,1.65,0,.2,2.7,6.6,col,4);s<0&&win(5,0,PI/2)},4.9,0,.3);
 part(1.75,_=>{B(0,1.65,3.4,10,2.7,.2,col,4);win(-s*.9,3.5,0,1.7,.001);win(-s*3.7,3.5,0,1.2,.5);
  B(s*2.6,1.42,3.47,1.34,2.34,.1,cWht);B(s*2.6,1.36,3.5,1.04,2.1,.08,cBlk)},0,3.4,10);
 part(2.25,_=>{B(s*10.1,1.55,1.3,.2,2.7,6.6,col,4);B(s*7.6,1.55,-1.9,5,2.7,.2,col,4);B(s*7.6,1.55,4.5,5.2,2.7,.2,col,4);B(s*7.6,1.3,4.57,4.2,2.2,.1,cWht,4)},s*7.6,1.3,5);
 if(u>2.4)for(const i of[-1,1])for(const k of[-1,1])B(i*4.96,1.65,k*3.46,.16,2.7,.16,cWht);     // corner boards
 if(u<5.6){B(0,.31,0,9.6,.02,6.6,cOsb,2);
  part(3,_=>{B(-3,.6,-2.4,2.2,.5,.9,cRed);B(-3,.95,-2.75,2.2,.5,.2,cRed);B(-3,.9,0,1.3,.75,.08,cBlk)},0,0,0,7);
  part(3.25,_=>{B(2.6,.55,1.7,1.6,.4,2.1,cWht);B(2.6,.8,2.5,1.6,.2,.5,cHouse[1])},0,0,0,7);
  part(3.5,_=>{B(1.5,1,-2,1.5,.08,.9,cWood,1);B(1.5,.65,-2,.15,.7,.15,cWood,1)},0,0,0,7);part(2,_=>B(-1,1.55,0,.12,2.5,6.4,cWht));part(2.5,_=>B(2,1.55,-.5,5.7,2.5,.12,cWht));
  for(let i=0;i<9;i++)part(4+i/8,_=>{const x=-4.6+i*1.15;B(x,3.07,0,.09,.14,7.6,cWood,1);B(x,4.1,0,.09,2,.09,cWood,1);
   for(const k of[-1,1])G(x,4.15,k*1.9,0,_=>{rx(k*.544);B(0,0,0,.09,.14,4.44,cWood,1)})},0,0,0,6)}
 part(5.5,_=>{roof(10,3.8,2.3,3);
  ci%3==1&&(B(-s*2.3,4.25,2,1.9,1.5,2,col,4),G(-s*2.3,5.28,2.1,PI/2,_=>P(0,0,0,2.4,.6,2.3,rf,sm)),win(-s*2.3,3,0,.9,0,4.25))},0,0,6);      // every third house gets a dormer
 part(5.75,_=>G(s*7.6,0,1.3,PI/2,_=>roof(6.6,2.6,1.6,2.9)));
 if(lod>1&&u>6.3&&u<7.1){const y=2.2+2.773*(u-6);for(const i of[-1,1])B(0,y+.3,i*(3.95-(y-3)*1.652),11.2,.3,.5,cDark,3),B(-5.9,y+.5,i*(3.95-(y-3)*1.652),.5,.6,.7,cYel)}     // the heads that lay the shingles
 part(13,_=>{B(s*2.6,.15,4.3,2.7,.3,1.7,cCon);B(s*2.6,.08,5.4,1.4,.16,.5,cCon);for(const i of[-1,1])B(s*2.6+i*1.2,1.5,4.95,.13,2.4,.13,cWht);B(s*2.6,2.78,4.35,3,.14,2,rf)},0,0,0,5);
 part(14,_=>{B(-s*2.6,5,-1.2,.9,2.7,.9,cBrick,14);B(-s*2.6,6.4,-1.2,1.12,.12,1.12,cCon)},-s*2.6,-1.2,.9);
 u>12.5&&(B(s*2.6,1.36,3.53,1.02,2.08,.08,dc),Q(s*2.6+.36,1.3,3.59,.09,.09,.09,cYel,3));
 u>15.5&&Q(s*2.6-.85,2.35,3.6,.16,.16,.16,[1,.8,.5],13.5)},

tree=(x,z,s,kd,c,lod)=>{
 if(kd){lod>0&&C(x,.5*s,z,.3*s,s,.3*s,cTrunk,16);K(x,2.7*s,z,3*s,3.8*s,3*s,c,12);lod>1&&K(x,4.6*s,z,2.1*s,3*s,2.1*s,c,12)}
 else{lod>0&&C(x,1.1*s,z,.34*s,2.2*s,.34*s,cTrunk,16);Q(x,3.7*s,z,4.2*s,3.6*s,4.2*s,c,12);lod>1&&Q(x+.9*s,3*s,z+.6*s,2.6*s,2.2*s,2.6*s,c,12)}},
car=c=>{B(0,.55,0,1.8,.55,4.3,c);B(0,1.02,-.2,1.62,.5,2.3,cGlass,6);for(const i of[-1,1])for(const j of[-1,1])C(i*.86,.33,j*1.35,.24,.66,.66,cBlk,0,1)},
truck=ci=>{B(0,1.1,0,19,.3,3.4,cDark,3);B(11.3,2.05,0,2.6,2.9,2.8,cRed);B(12.62,2.5,0,.06,1.1,2.4,cGlass,6);
 for(const x of[-7,-5.5,3,10.8])for(const i of[-1,1])C(x,.55,i*1.45,1.1,1.1,.45,cBlk,0,2);
 B(-9.6,1.9,0,.12,.6,3.2,cYel,8.1);G(0,1.25,0,0,_=>house(99,ci,1,0,1))},
// a nail lying along its own x axis, point first
nail=(x,y,z,a,b)=>{push();tr(x,y,z);ry(a);rz(b);C(0,0,0,.058,.0033,.0033,cSteel,3,1);C(-.03,0,0,.0012,.0078,.0078,cSteel,3,1);K(.034,0,0,.01,.0033,.0033,cSteel,3,1);pop()},

// ---- title: the finished product on a turntable ----
sTitle=t=>{const a=t*.25+.6;cam(cos(a)*28-sin(a)*6.5,4.6,sin(a)*28+cos(a)*6.5,-sin(a)*6.5,2.9,cos(a)*6.5,30,5);
 indoor=dome=dusk=0;sun=[.5,.8,.4];sunC=[2.9,2.8,2.6];ambC=[.2,.36,.4];gndC=[.08,.16,.17];fogC=[.03,.16,.18];skyC=fogC;fogD=.011;expo=.75;shR=16;
 NB(0,-.5,0,600,1,600,[.05,.3,.33]);C(0,.2,0,24,.4,24,cWht);E(7,0,10,0,34,20,34,[.1,.13,.13]);C(0,.02,0,25,.04,25,cYel);
 G(0,.4,0,t*.5,_=>house(99,0,1,0,1))},

// ---- 1: the nail machine, at table-top scale ----
sNail=t=>{const q=t<2?8:16,c=t*q,p=c%1,n=floor(c),N=t<2?n:n-16,
 cut=exp(-(((p-.65)/.1)**2)),hit=exp(-(((p-.45)/.08)**2)),bl=.065*min(p/.35,1),px=.135-hit*.055;
 t<2?cam(.2-.02*t,1.16,8.26,.03,1.08,8,26,13):t<4?cam(-.82+.08*(t-2),1.34,8.5,-.42+.08*(t-2),1.1,8,30,11):
 t<7.5?cam(.8,1.5,8.95-.02*(t-4),.02,1,8.2,34,6):cam(.34-.02*(t-7.5),1.22,8.9,.035,.84,8.45,30,9);
 inside();hall();aoR=.012;shR=.9;hud=N;
 push();tr(0,1,8);
 B(0,-.04,-.05,1.8,.08,.7,cSteel,3);for(const i of[-1,1])for(const j of[-1,1])B(i*.8,-.54,-.05+j*.3,.06,.92,.06,cDark);
 G(-.6,.26,0,0,_=>{rz(-c*.5);C(0,0,0,.36,.36,.13,cSteel,17,2);for(const i of[-1,1])C(0,0,i*.07,.44,.44,.012,cDark,3,2);B(.16,0,.078,.08,.04,.006,cYel)});
 for(const i of[-1,1])B(-.6,.13,i*.1,.05,.26,.02,cTeal);
 C(-.3,.085,0,.6,.0033,.0033,cSteel,3,1);
 B(-.33,.085,-.03,.3,.12,.012,cTeal);for(let i=0;i<7;i++)C(-.435+i*.035,.085+(i%2?.018:-.018),0,.03,.03,.03,cDark,3,2);
 B(-.16+.05*min(p/.35,1),.085,0,.035,.05,.05,cYel);
 B(-.045,.07,0,.05,.14,.12,cDark,3);
 for(const i of[-1,1])B(0,.085,i*(.045-cut*.022),.012,.04,.04,cSteel,3);
 if(p<.75){C(.004+bl/2,.085,0,bl,.0033,.0033,cSteel,3,1);p>.45&&C(.004+bl,.085,0,.0012,.0078,.0078,cSteel,3,1)}
 C(px,.085,0,.02,.022,.022,cSteel,3,1);B(px+.06,.085,0,.1,.07,.07,cDark,3);
 B(.08,.11,-.2,.6,.22,.2,cTeal,19);B(.08,.012,-.098,.6,.024,.006,cYel,8);
 for(let i=0;i<4;i++)C(-.045+(i&1?.016:-.016),.1425,i>1?.042:-.042,.009,.005,.009,cSteel,3);
 B(.02,.003,0,.24,.006,.16,cDark,3);C(-.02,.17,-.07,.006,.006,.2,cBlk,0,2);C(-.02,.13,.028,.006,.08,.006,cBlk);
 B(.33,.2,-.2,.1,.16,.1,cDark,3);for(let k=0;k<3;k++)Q(.305+k*.025,.23,-.148,.014,.014,.01,k?k>1?[1,.1,.05]:[1,.6,0]:[.1,1,.3],13+(k?.02:.3)+.3*(k==1&&p<.3));
 G(.25,.14,-.09,0,_=>{rz(-c*TAU);C(0,0,0,.2,.2,.03,cDark,3,2);B(.06,0,.017,.05,.03,.008,cRed)});
 Q(-.12,.245,-.2,.03,.03,.03,[.1,1,.3],13.1+.3*exp(-p*4));
 if(p>.6&&p<.9){const e=(p-.6)/.3;for(let i=0;i<4;i++)B(e*.07*(hs(n+i)-.4),.085+e*.05*hs(n+i*7)-e*e*.03,e*.08*(hs(n*3+i)-.5),.0025,.0025,.0025,[1,.6,.2],13.6);
  SP(0,.085,0,.07,sc([.6,.3,.1],1-e))}
 G(.035,.032,.18,0,_=>{rx(.13);B(0,0,0,.09,.004,.31,cSteel,3);for(const i of[-1,1])B(i*.045,.01,0,.004,.02,.31,cSteel,3)});
 for(let k=0;k<7;k++){const i=n-k,a=(c-i-.75)/q*BAR;if(a>0&&i>=0){let y,z;
  if(a<.07){y=.085-a*a*7;z=a*.45}else if(a<.47){z=.03+(a-.07)*.75;y=.054-(z-.03)*.13}else{const b=a-.47;z=.33+b*.75;y=.015-4.9*b*b}
  y>-.2&&nail(.035+(hs(i)-.5)*.03,y,z,-PI/2+(hs(i+.5)-.5)*.5,(hs(i+.2)-.5)*.3)}}
 {const up=ss(8.8,9.3,t)*.3,ov=ss(9.2,9.9,t)*.6,
  box=(x,y,full)=>G(x,y,0,0,_=>{B(.035,-.26,.45,.3,.02,.3,cOsb);B(.035,-.17,.607,.14,.09,.002,cWht);B(.035,-.185,.608,.1,.03,.002,cBlk,8);for(const i of[-1,1])B(.035+i*.15,-.17,.45,.012,.2,.3,cOsb),B(.035,-.17,.45+i*.15,.3,.2,.012,cOsb);
   if(full)for(let i=0;i<min(180,N*.7);i++)nail(.035+(hs(i)-.5)*.22,-.245+i*.0006+hs(i+.7)*.01,.45+(hs(i+.3)-.5)*.22,hs(i+.1)*7,(hs(i+.9)-.5)*.4)});
  box(ov,up,1);t>9.2&&box(ov-.6,0);
  B(.035,-.5,.45,1.6,.46,.4,cDark,3);
  arm(-.45,-.27,.45,.035+ov,up-.02+.3*ss(8.7,8.4,t),.45,.42)}
 for(let k=0;k<8;k++){const x=(k%4-1.5)*1.3,z=-1.3-(k>>2)*1.2;B(x,-.04,z,1,.08,.7,cSteel,3);B(x,.11,z-.1,.6,.22,.2,cTeal);B(x,-.54,z,.9,.92,.06,cDark);
  Q(x-.2,.26,z-.1,.03,.03,.03,[.1,1,.3],13.2+.3*((c+k*.37)%1<.5));G(x+.18,.14,z+.01,0,_=>{rz(-c*TAU-k);C(0,0,0,.2,.2,.03,cDark,3,2);B(.06,0,.017,.05,.03,.008,cRed)})}
 t<2&&note(.03,.089,0,'steel wire, 3.3 mm',ss(.3,.6,t)*ss(2,1.8,t),130,-170);
 pop()},

// ---- 2: the sawmill line ----
sLum=t=>{const T=t*BAR,seg=(a,b,f)=>b-a>.01&&f((a+b)/2,b-a),ly=floor(t-2.03)+4;
 t<4?cam(-11+t*.5,2.8,15.8,-4.6+t*.5,1.2,10,38,3):t<8?cam(5.6-.08*(t-4),1.8,11.35,2.9,1.05,10,28,8):cam(18,3.4+.25*(t-8),16.5+.3*(t-8),10.5,1,11.2,36,3);
 inside();hall();aoR=.12;shR=t<4||t>=8?10:3.5;
 push();tr(0,0,10);
 B(-9.5,.45,0,11,.9,1,cDark,3);B(8.2,.42,0,13,.84,1.2,cDark,3);
 for(let x=2.9;x<14.6;x+=.45)C(x,.9,0,.12,.12,1.15,cSteel,3,2);
 for(let i=0;i<11;i++)B(-14.6+(i+t*8/.9%1)*.9,.96,0,.25,.14,.8,cYel);
 B(-4,1.3,0,2,2,1.9,cTeal,19);
 C(-7.5,1.22,0,.5,1.25,1.25,cTeal,19,1);B(-7.5,.5,0,.7,1,1.6,cDark,3);        // debarker: a ring of knives, bark flying off
 G(-7.5,1.22,0,0,_=>{rx(T*7);for(let k=0;k<3;k++)rx(TAU/3),B(.28,.42,0,.06,.3,.12,cSteel,3)});
 for(let i=0;i<24;i++){const ph=(T*1.3+hs(i+.5))%1;B(-7.5+(hs(i+.1)-.5)*.5,1.3+ph*.9*hs(i+.2)-ph*ph*1.8,(hs(i+.3)-.5)*(.6+ph*2),.03,.012,.05,cTrunk)}
 {const w=t-floor(t-1.53),k=ss(1.53,2.03,w)*(1-ss(2.03,2.5,w));arm(16.2,0,1.2,mix(14.6,13.6,k),mix(1.7,.7+ly*.04,k),mix(0,2.6,k),2)}
 for(let r=0;r<3;r++)for(let i=0;i<4-r;i++)C(-10,.22+r*.37,-2.4-(i+r*.5)*.44,4,.42,.42,cTrunk,16,1);     // logs waiting their turnB(-4,2.32,0,2.04,.1,1.94,cYel,8.08);B(-5.01,1.25,0,.02,.7,.7,cBlk);B(-2.99,1.05,0,.02,.3,.6,cBlk);
 B(1.9,1.1,0,1.5,1.6,1.8,cTeal,19);B(1.9,1.92,0,1.54,.1,1.84,cYel,8.08);
 for(let i=0;i<7;i++)C(2.75,1.02,(i-3)*.052,.62,.62,.008,cSteel,3,2);
 B(2.75,1.42,0,.7,.06,.5,cOrg);B(2.42,1.2,0,.04,.5,.5,cOrg);
 for(let j=floor(t)-3;j<=floor(t)+2;j++){const w=t-j,h=min(8*w+2.75,15),tl=min(8*w-1.25,11),e=ss(1.53,2.03,w);
  seg(tl,min(h,-7.5),(c,l)=>C(c,1.22,0,l,.42,.42,cTrunk,16,1));seg(max(tl,-7.5),min(h,-4),(c,l)=>C(c,1.22,0,l,.37,.37,cWood,1,1));
  seg(max(tl,-4),min(h,2.75),(c,l)=>B(c,1.005,0,l,.089,.31,cWood,1));
  e<1&&seg(max(tl,2.75),h,(c,l)=>{for(let i=0;i<6;i++){const z=mix((i-2.5)*(.052+ss(3.2,5.5,c)*.05),2.6+(i-2.5)*.092,e),y=mix(1.005,.22+ly*.04,e);
   B(c,y,z,l,e>.5?.038:.089,e>.5?.089:.038,cWood,1);h>8.75&&e<.5&&B(h-.5,1.05,z,.14,.002,.03,cBlk)}})}
 for(let l=0;l<ly;l++)for(let i=0;i<6;i++)B(13,.22+l*.04,2.6+(i-2.5)*.092,4,.038,.089,cWood,1);
 for(const x of[11.6,14.4])B(x,.1,2.6,.1,.2,.7,cWood,1),t>10.5&&B(x+(x<13?.5:-.5),.2+ly*.02,2.6,.05,ly*.04+.06,.6,cBlk);       // strapped
 for(const i of[-1,1])B(6,1.6,i*.75,.12,1.4,.12,cYel);
 B(6,2.3,0,.3,.2,1.7,cYel);B(6,1.052,0,.012,.004,.52,[1,.05,.02],13.6);SP(6,1.06,0,.5,[.5,.02,.01]);
 B(8.25,1.6-.34*exp(-(((t+.75)%1-.5)**2)*300),0,.2,.5,.6,cRed);B(8.25,2.2,0,.3,.9,.3,cDark,3);
 for(let i=0;i<50;i++){const ph=(T*1.7+hs(i))%1;(t-ph/1.7/BAR+9)%1<.5&&B(2.75+ph*1.5*(hs(i+.1)-.35),1.15+ph*1.5*hs(i+.2)-ph*ph*2.2,(hs(i+.3)-.5)*(.35+ph*1.6),.014,.014,.014,cWood)}
 t%1<.5&&SP(2.8,1.3,0,1.3,[.3,.25,.18],.3);
 note(3.3,1.05,.16,'“2 × 4”|actually 1½ × 3½ in',ss(4.6,5,t)*ss(7.9,7.6,t),110,-120);
 pop()},

// ---- 3: the framing table ----
sWall=t=>{const T=t*BAR,SX=i=>-3.048+i*.4064,tl=ss(11,12.5,t)*PI/2,rd=t>13?(t-13)**2*14:0,
 pr=cl((t-7)/2)*4,ek=min(floor(pr),3),ef=pr-ek,RC=[[-.61,-.8],[1.016,-.8],[1.016,.4],[-.61,.4],[-.61,-.8]],
 rpx=mix(RC[ek][0],RC[ek+1][0],ef),rpz=mix(RC[ek][1],RC[ek+1][1],ef),
 bx=t<4?-3.5:t<6?SX((t-4)*8):t<7?mix(3.45,-.61,ss(6.5,7,t)):t<9?rpx:mix(-.61,-3.5,ss(9,9.6,t)),
 e0=1-ss(0,.25,t),ay=drp(t,10,2.4),ag=ss(9,9.5,t)*(1-ss(10.1,10.8,t));
 t<4?cam(-4.6+t*.35,3.3,14.6,-.8+t*.3,.95,10,36,3):t<6?cam(bx+1.1,1.5,12.6,bx-.1,.98,11.28,30,8):t<7?cam(.6,7.2,13.4,0,.9,10.1,40,2):
 t<9.75?cam(rpx+1.4,2.4,12+rpz,rpx,1,10+rpz,32,6):cam(3-.1*(t-9.75),2.4,17.6,.4+rd*.4,1.9,10.9,40,2.5);
 inside();hall();aoR=.08;shR=5.5;
 push();tr(0,0,10);
 B(0,.42,0,7.2,.84,3.5,cTeal);B(0,.87,0,7,.06,3.4,cDark,3);B(0,.3,1.76,7.2,.5,.02,cYel,8.07);
 B(0,.5,-4.4,6.2,1,1.3,cWood,1);
 for(const i of[-1,1])B(0,.95,i*1.95,7.6,.1,.14,cDark,3);
 for(let i=0;i<16;i++)B(SX(i),.93,1.4+.1*ss(.1,0,t-(i+1)/4),.07,.06,.12,cYel,19);
 push();tr(rd,.9+min(rd,.4),1.3);rx(tl);tr(0,0,-1.3);
 B(-e0*7,.0445,1.281,6.134,.089,.038,cWood,1);B(e0*7,.0445,-1.281,6.134,.089,.038,cWood,1);
 for(let i=0;i<16;i++){const a=(t-(i+1)/4)/.22+1;if(a>0){const z=-((1-cl(a))**2)*4.5;
  if(i<7||i>9)B(SX(i),.0445,z,.038,.089,2.524,cWood,1);
  else B(SX(i),.0445,.85+z,.038,.089,.824,cWood,1),B(SX(i),.0445,-1.101+z,.038,.089,.322,cWood,1);
  i==10&&(B(.203,.0445,-.87+z,1.588,.089,.14,cWood,1),B(.203,.0445,.419+z,1.588,.089,.038,cWood,1))}}
 for(let i=0;i<min(16,(t-4)*8+.6);i++)for(const k of[-1,1])C(SX(i),.0895,k*1.281,.011,.002,.011,cDark,3);
 if(t<7)for(let i=0;i<4;i++){const a=(t-6-i/4)/.22+1,x=-2.3+i*1.5335;if(a>0){const y=(1-cl(a))**2*1.6;B(x,.0945+y,0,1.5335,.011,2.6,cOsb,2);
  a<1.7&&(B(x,.3+y,0,1,.06,1.6,cYel),C(x,1.33+y,0,.05,2,.05,cDark))}}
 else{B(-1.8385,.0945,0,2.457,.011,2.6,cOsb,2);B(2.0415,.0945,0,2.051,.011,2.6,cOsb,2);B(.203,.0945,-1.05,1.626,.011,.5,cOsb,2);B(.203,.0945,.85,1.626,.011,.9,cOsb,2);
  const lf=ss(9,9.7,t);lf<1&&(B(.203+lf*2.5,.0945+lf*2.5,-.2,1.626,.011,1.2,cOsb,2),lf>0&&B(.203+lf*2.5,.3+lf*2.5,-.2,1,.06,.8,cYel));
  for(let k=0;k<4;k++){const f=cl(pr-k);if(f>0){const[a,b]=RC[k],[c,d]=RC[k+1],x1=mix(a,c,f),z1=mix(b,d,f);B((a+x1)/2,.1005,(b+z1)/2,abs(x1-a)+.014,.002,abs(z1-b)+.014,cBlk)}}}
 t>9.4&&(B(.203,.11+ay,-.2,1.61,.1,1.19,cWht),B(.203,.13+ay,-.2,1.4,.08,.98,cGlass,6));
 t>10.72&&(B(2.4,.1005,.9,.5,.002,.28,cRed),B(2.4,.101,.9,.42,.002,.2,cOsb,2));       // stamped: inspected
 note(SX(3.5),.1,1.25,'16 in. on centre',ss(1.4,1.8,t)*ss(3.9,3.6,t),-40,-170);
 pop();
 {const k=ss(10.5,10.7,t)*(1-ss(10.75,11,t));arm(4.4,0,-1.4,mix(mix(3.4,.203,ag),2.4,k),mix(mix(2.6,1.3+ay,ag),1.02,k),mix(mix(-1.2,-.2,ag),.9,k),2.6)}
 B(0,7.2,-7,90,.3,.3,cYel);B(0,7.2,1.3,90,.3,.3,cYel);
 if(t>12.3)for(const i of[-1,1])C(rd+i*2,5.5+min(rd,.4)/2,1.3,.05,3.4-min(rd,.4),.05,cDark);
 for(let k=0;k<6;k++){const x=-36+(t*4+k*13)%78;B(x,4.4,-7,6.1,2.6,.11,cOsb,2);B(x+.2,4.5,-6.93,1.4,1,.06,cGlass,6);for(const i of[-1,1])C(x+i*2,6.4,-7,.05,1.4,.05,cDark)}
 B(bx,2.1,0,.3,.3,4.1,cYel,19);for(const i of[-1,1])B(bx,1.5,i*1.95,.2,1.1,.2,cYel,19);
 if(t>3.5&&t<6.3){const n=floor((t-4)*16),f=(t-4)*16%1;for(const i of[-1,1]){const r=t>4&&t<6&&(n&1?1:-1)==i?exp(-f*5):0;
  B(bx,1.4+r*.04,i*1.281,.14,.36,.14,cOrg);C(bx,1.12+r*.04,i*1.281,.04,.2,.04,cSteel,3);B(bx,1.78,i*1.281,.06,.5,.06,cDark);
  r>.2&&SP(bx,1.03,i*1.281,.3,[r,r,r],.5*r)}}
 if(t>=6.5&&t<9.3){B(bx,1.75,rpz,.2,.5,.2,cYel);C(bx,1.25,rpz,.07,.5,.07,cSteel,3);C(bx,1.04,rpz,.02,.1,.02,cBlk);
  if(t>7&&t<9){for(let i=0;i<26;i++){const ph=(T*2.3+hs(i))%1;B(bx+ph*.9*(hs(i+.1)-.5),1.02+ph*.7*hs(i+.2)-ph*ph*.9,rpz+ph*.9*(hs(i+.3)-.5),.012,.012,.012,cOsb)}
   SP(bx,1.1,rpz,.6,[.3,.25,.2],.3)}}
 pop()},

// ---- 4 and 5: three assembly lines; a house's state depends only on how far along the line it is ----
hci=(j,l)=>l==1&&j==1?6:((j*5+l*2)%6+6)%6,PH=[0,4.5,2.2],
plant=t=>{wipeX=48;
 for(let l=0;l<3;l++){const z=-30*l,v=t-42+PH[l],
  jp=round((v-9.6)/6),ma=ss(1.9,1.2,abs(v-6*jp-9.7)),cp=cHouse[hci(jp,l)],
  jd=round((v-12.3)/6),ud=v-6*jd,hx=5*ud+2.6,g1=ss(11.5,12.5,ud),g2=ss(12.55,13.2,ud),
  ax=g2>0?mix(hx,57.5,g2):mix(57.5,hx,g1),ay=g2>0?mix(1.76,2.4,g2):mix(2.4,1.76,g1),az=z+(g2>0?mix(4.3,7.9,g2):mix(7.9,4.3,g1));
  for(const i of[-1,1])B(60,.1,z+i*3,300,.2,.3,cDark,3),NB(60,.01,z+i*6.4,300,.02,.25,cYel);
  NB(60,.03,z,300,.06,5.6,cBlk,7+2.33/4);       // slats moving at line speed
  NB(60,12.75,z,300,.5,.6,cYel);for(const x of[-2,20,42,54,76,92])NB(x,.012,z,.25,.02,12.8,cYel),NB(x+9,11.6,z-7.6,5,1.6,.15,x%4?cTeal:cYel),NB(x+9,12.6,z-7.6,.1,.6,.1,cDark);      // station lines and boards
  for(let j=floor((v-44)/6);j<=(v+13)/6;j++){const u=v-6*j,x=5*u;
   const rj=hci(j,l)>5&&u>17.5?(u-17.5)**2*40:0;                 // unapproved colour: up and out
   B(x,.2,z,18,.4,9.4,cDark,3);B(x,.2,z+4.72,18,.42,.06,cYel,8.07);rj<30&&G(x,.4+rj,z,0,_=>{house(u,hci(j,l),1,0,2);if(rj)for(const i of[-1,1])C(i*3,9,0,.06,7,.06,cDark)})}
  // paint tunnel
  for(const i of[-1,1])Q(44.5,10.4,z+i*7.1,.45,.45,.45,cOrg,13+.5*(sin(secs*7+i)>0)),B(48,5,z+i*7.4,7,10,.5,cTeal,18),B(44.5,5,z+i*7.1,.3,10,.3,cYel,8.2),B(51.5,5,z+i*7.1,.3,10,.3,cYel,8.2);
  B(48,10.25,z,7,.5,15.3,cTeal,18);for(const i of[-1,1])NB(48,9.95,z+i*3.5,6,.08,.3,cWht,13.3);
  for(let i=0;i<4;i++){const f=(secs*.2+i/4)%1;SP(48,11.5+f*5,z,2+f*4,sc(cp,.25*(1-f)*ma),.3*(1-f)*ma)}
  for(let i=0;i<9;i++)C(48,.8+sin(i/8*PI)*8.6,z+cos(i/8*PI)*6.7,.3,.3,.6,cSteel,3,2);
  if(ma>0)for(let i=0;i<22;i++){const f=(secs*.3+hs(i+l*30))%1;SP(46+hs(i+.4)*4+f*2,.5+hs(i+.2)*8,z+(hs(i+.6)-.5)*13,(3+3*f)*ma,sc(cp,.5*(1-f)*ma),.45*(1-f)*ma)}
  // inspection: a scan line runs over each finished house and the lamp goes green
  for(const i of[-1,1])B(85,4.7,z+i*7.2,.4,9.4,.4,cYel,8.2);
  B(85,9.6,z,.4,.4,14.8,cYel,8.2);
  {const ji=round((v-17)/6),k=abs(v-6*ji-17)<1.5;Q(85,10.2,z,.6,.6,.6,k&&hci(ji,l)<6?[.1,1,.3]:[1,.1,.05],13.3+.3*(sin(secs*12)>0));
   k&&(B(85,4.7+4.3*sin(secs*5),z,.06,.06,14,[.2,1,.4],13.3),SP(85,4.7+4.3*sin(secs*5),z+7,2.5,[.1,.5,.2]))}
  // the robot that hangs the door
  arm(60.5,0,z+9.8,ax,ay,az,3.9);
  g2<=0&&B(ax,ay-.4,az-.5,1.02,2.08,.08,cDoor[hci(jd,l)%3]);
  for(let i=0;i<5;i++)B(56.4,1.24,z+8.4+i*.14,1.02,2.08,.08,cDoor[i%3])}},
sPlant=t=>{const u=t-42,hx=5*u;
 u<4?cam(hx-13,10.5,15,hx+1,2,0,36,3):u<6?cam(hx+11.5,5.7,6.8,hx,4.1,0,34,4):u<8?cam(hx-9,9.5,12.5,hx+1,4.3,0,36,3):
 u<12?cam(67,3.3,11,53+(u-8)*1.6,2.9,0,34,3.5):u<13.5?cam(hx+7,2.7,13.5,hx+2.2,2.2,3.5,32,4):u<16?cam(hx+11-(u-13.5),7.2,17,hx,3.5,0,34,3):
 cam(hx+40-(u-16)*2,6.5+(u-16)*1.6,24+(u-16)*2,hx-22,-2,-18,44,2);
 inside();hall();plant(t);aoR=u<16?.5:.9;
 if(u>1&&u<2){const k=.07*exp(-(u*4%1)*6);eye[1]-=k;tgt[1]-=k}                    // each wall lands with a bumpshR=u<16?17:95;u<16||(shC=[hx-15,0,-22]);
 note(hx-2.6,7,-1.2,'decorative',ss(14.2,14.5,u)*ss(15.9,15.6,u),-150,-70)},

// ---- 5b: out of the door, onto the road ----
sShip=t=>{cam(96-5*t,3+t,26+t,28+12*t,5,-28,40,2.5);outside(0);shR=85;shC=[45,0,-28];aoR=.8;
 NB(100,-.5,0,4e4,1,4e4,cGrass,10);B(45,.02,-30,90,.04,112,cCon,9);
 B(-60,13,-30,120,26,150,H(0x7c9a9e),18);B(.05,2.6,-30,.2,.8,150,cYel);
 for(let i=0;i<6;i++)P(-10-i*20,28.5,-30,20,5,150,cDark);
 for(const z of[10,-70]){C(-40,37,z,4.5,22,4.5,cCon);
  for(let i=0;i<6;i++){const f=(secs*.07+i/6)%1;SP(-40+f*f*30,50+f*34,z,9+f*22,sc([1,1,1],.55*(1-f)),.5*(1-f))}}
 for(let i=0;i<16;i++)tree(70+i*38,i&1?-15:-45,1.1+hs(i)*.4,i%4==3,cLeaf[i%3],2),i<10&&G(14+i*3.2,0,22,0,_=>car(cCar[i%5]));
 B(52,4,24,.4,8,.4,cDark);B(52,7,24,.5,2.4,6,cYel);
 for(let i=0;i<9;i++)B(.12,17,-98+i*17,.2,3.4,11,cGlass,6),i<3&&(B(58+i*5,5,30,.12,10,.12,cWht),B(59.3+i*5,9.2+sin(secs*5+i)*.1,30,2.4,1.3,.04,cHouse[i]));
 for(const z of[-15,-45]){B(14,2.3,z,13,2.9,2.6,cWht);B(14,.95,z,13,.2,2.7,cDark,3);for(const x of[9,10.5,19])for(const i of[-1,1])C(x,.5,z+i*1.1,1,1,.4,cBlk,0,2)}
 for(let l=0;l<3;l++){const z=-30*l;B(.1,5.2,z,.3,10.4,16,cBlk);B(.2,10.7,z,.3,.6,17.2,cYel,8.2);B(325,.05,z,650,.1,9,cBlk,11.175);
  for(let j=-5;j<0;j++){const w=t-22-6*j+PH[l];w>-1.7&&w<13&&G(5*w+(w>0?6*w*w:0)-2,0,z,0,_=>truck(hci(j,l)))}}},

// ---- 6 and 7: the site. Streets, lots and trees are laid out once; every 200 m tile is printed the same way ----
RD=[[-100,0,100,0],[-50,3.5,-50,62],[50,3.5,50,62],[-62,-3.5,-62,-58.5],[-67,-62,67,-62],[62,-3.5,62,-58.5]],
dsg=(x,z,[a,b,c,d])=>{const ux=c-a,uz=d-b,k=cl(((x-a)*ux+(z-b)*uz)/(ux*ux+uz*uz));return hypot(x-a-ux*k,z-b-uz*k)},
HS=[],TR=[];
RD.map(([a,b,c,d],ri)=>{const L=hypot(c-a,d-b),ux=(c-a)/L,uz=(d-b)/L;
 for(let s=5.5,k=0;s<L;s+=10.5,k++)for(const sd of[-1,1]){const o=k&1?16.5:7,x=a+ux*s-uz*sd*o,z=b+uz*s+ux*sd*o;
  if(abs(x)<97&&abs(z)<97&&RD.every((q,qi)=>qi==ri||dsg(x,z,q)>o-.1)){
   if(k&1)s<L-9&&HS.every(h=>hypot(h[0]-x,h[1]-z)>17)&&HS.push([x,z,atan2(uz*sd,-ux*sd)]);
   else TR.push([x,z,.8+hs(x+z)*.5,0])}}});
for(const cx of[-50,50])for(let k=0;k<3;k++){const a=PI*(.2+.3*k);HS.push([cx+cos(a)*25,66+sin(a)*25,atan2(-cos(a),-sin(a))])}
for(let i=0;i<90;i++){const x=(hs(i)-.5)*188,z=(hs(i+.5)-.5)*188;
 RD.every(q=>dsg(x,z,q)>24)&&HS.every(h=>hypot(h[0]-x,h[1]-z)>9.5)&&hypot(abs(x)-50,z-66)>15&&TR.push([x,z,.9+hs(i+.2)*.7,i%5?0:1])}
HS.sort((a,b)=>b[0]-a[0]);TR.sort((a,b)=>b[0]-a[0]);
HS.map((h,i)=>{h[3]=(i*5+2)%6;h[4]=70+floor(i*60/HS.length)/16});TR.map((q,i)=>q[4]=76+floor(i*60/TR.length)/16);
const ipl=(A,r)=>{r=cl(r,0,A.length-1.001);const i=floor(r);return mix(A[i][0],A[i+1][0],r-i)},
// where the gantry bridge is: one pass each for streets, houses, lawn and trees
brX=t=>t<66?-108:t<69.5?-108+216*(t-66)/3.5:t<70?mix(108,HS[0][0],ss(69.5,69.9,t)):t<73.75?ipl(HS,(t-70)/3.75*HS.length):
 t<74?mix(HS[HS.length-1][0],-108,ss(73.75,74,t)):t<76?-108+108*(t-74):t<79.75?mix(108,ipl(TR,(t-76)/3.75*TR.length),ss(76,76.3,t)):
 mix(TR[TR.length-1][0],-108,ss(79.75,80.6,t)),
tile=(ox,oz,t,lod)=>{const bx=brX(t),rb=t<70?bx:1e5;push();tr(ox,0,oz);
 RD.map(([a,b,c,d],i)=>{const y=.03+i*.006;
  if(b==d){const x=min(c,rb);x>a&&(B((a+x)/2,y,b,x-a,.06,10,cBlk,11.175),x<c&&lod&&B(x,.1,b,.6,.05,7,[1,.35,.08],13.3))}
  else{const e=cl((rb-a)/15);e>0&&B(a,y,b+(d-b)*e/2,10,.06,abs(d-b)*e,cBlk,11.175)}});
 for(const x of[-50,50]){const k=ss(15,25,rb-x);k>0&&C(x,.07,66,24*k,.07,24*k,cBlk,11.995)}
 HS.map(([x,z,a,ci,T],i)=>{const e=(t-T)/.14+1;
  // surveyors' stakes mark each lot from the moment the street passes it until its house lands
  lod>0&&e<1&&x<rb&&G(x,0,z,a,_=>{for(const k of[-1,1])B(k*9.5,.6,10,.1,1.2,.1,cWood,1),B(k*9.5+.25,1.05,10,.5,.3,.03,cRed)});
  if(e>0){
  const li=cl((t-(lod>1?84+floor(hs(i)*28)/8:86.5+hs(i+ox+oz*.7)*4.5))*6)*.92;
  G(x,e<1?24*(1-e*e):abs(sin((e-1)*8))*exp(1-e)*.5,z,a,_=>{house(99,ci,1,li,lod>1?1:lod-1);
   if(lod>1){
    (t>=76||t>74&&x<bx)&&(B(7.6,.04,8.05,4.6,.08,6.9,cCon),B(2.6,.04,8.6,.9,.08,6,cCon));
    const f=ss(0,.15,t-76-i/HS.length*3.75),k=ss(0,.5,t-80-hs(i+.4)*1.4);
    f>0&&(B(0,.5*f,-9.5,20.5,f,.08,cWht,15),B(-10.25,.5*f,-6.4,.08,f,6.2,cWht,15),B(10.25,.5*f,-6.4,.08,f,6.2,cWht,15),
     B(4.6,.55*f,11,.08,1.1*f,.08,cWht),B(4.6,1.15*f,11.05,.25,.22*f,.45,cDark),
     Q(-2.3,.45*f,4.2,1.3,.9*f,1.1,cLeaf[1],12),Q(-4.6,.4*f,4.2,1.1,.8*f,1,cLeaf[0],12),
     B(-5.4,.4*f,6.3,7.6,.8*f,.7,cLeaf[2],12),B(9.7,.5*f,5.3,.5,f,.5,cLeaf[0]),B(9.7,.5*f,5.9,.5,f,.5,cDoor[1]),
     i%4?i%4>2?(C(-4,.55*f,-6.6,3.2,.1,3.2,cBlk),C(-4,.25,-6.6,2.8,.5*f,2.8,cDark,3)):i%4>1&&(K(3,2.3*f,-5.8,2.8*f,.7,2.8*f,cRed),C(3,1.1*f,-5.8,.07,2.2*f,.07,cWht)):
      (B(-3,.03,-6.6,6.2*f,.1,3.7,cWht),B(-3,.05,-6.6,5.5*f,.1,3,H(0x1d86b8),20)));
    k>0&&G(7.6,0,8+(1-k)*8.5,0,_=>car(cCar[i%5]));
    if(t>82&&i%3==1)for(let k=1;k<11;k++){const a=secs*2.2+i,r=k*.5;SP(-3+cos(a)*r,.3+r*(5.5-r)*.22,8.6+sin(a)*r,.3,[.3,.3,.32])}     // lawn sprinkler
    li>0&&(SP(1.75,2.35,3.9,2.2,sc([.8,.5,.25],li)),i%3||B(-.9,1.75,3.62,1.3,1,.02,[.3,.5,1],13.04+.1*hs(floor(secs*8)+i)))}});      // porch lamp; in every third house the television is on
  if(lod>1&&e>1&&e<3.5)for(let k=0;k<6;k++){const a=1-(e-1)/2.5,r=6+2*e;SP(x+cos(k*1.05+i)*r,1.2,z+sin(k*1.05+i)*r,5+2*e,sc([.3,.23,.16],a*.6),.5*a)}}});
 TR.map(([x,z,s,kd,T],i)=>{const e=cl((t-T)/.1);if(e>0){tree(x,z,s*(1-(1-e)*(1-e)+sin(e*PI)*.3),kd,cLeaf[i%9==4?3:i%3],lod);
  // as rated: one tyre swing
  lod>1&&e==1&&!kd&&i%4==1&&G(x+1.5*s,2.9*s,z,i,_=>{rz(sin(secs*1.8+i)*.3);C(0,.4-1.45*s,0,.04,2.9*s-.8,.04,cWood);C(0,.8-2.9*s,0,.24,.8,.8,cBlk,0,1)})}});
 {const k=ss(76.3,76.5,t)*(1.3-.3*ss(76.5,76.8,t));
  k>0&&(Q(84,15*k,-84,10*k,7*k,10*k,cWht),C(84,6*k,-84,1.6,12*k,1.6,cWht),lod>0&&(C(84,14.2*k,-84,10.3*k,1,10.3*k,cDoor[1]),[0,1,2,3].map(i=>B(84+cos(i*PI/2+.8)*4,6.5*k,-84+sin(i*PI/2+.8)*4,.35,13*k,.35,cWht))))}
 if(lod>1&&t>79.2){const k=ss(79.2,79.5,t);G(-87,0,87,.5,_=>{        // the playground: swings, a slide, a bench, sand
  B(0,.05,0,12,.1,10,H(0xd9c08a));B(-3,2.4*k,0,.1,.1,3.4,cRed);B(0,.45*k,4.2,2.2,.08,.5,cWood,1);B(0,.22*k,4.2,1.8,.44*k,.08,cDark);
  for(const i of[-1,1])B(-3,1.2*k,i*1.65,.1,2.4*k,.1,cRed),G(-3,2.35*k,i*.7,0,_=>{rx(sin(secs*2.4+i)*.5);B(0,-.9,0,.03,1.8,.03,cDark);B(0,-1.8,0,.45,.05,.22,cBlk)});
  B(2.5,k,-1.2,.9,2*k,.9,cDoor[1]);push();tr(2.5,1.05*k,.9);rx(.55);B(0,0,0,.8,.06,3.4,cYel);pop()})}
 lod>1&&t>79.6&&[[-44.5,6.6],[55.5,6.6],[-56.5,-6.6],[67.5,-6.6]].map(([x,z])=>{B(x,1.2,z,.08,2.4,.08,cSteel,3);C(x,2.3,z,.8,.8,.05,cRed,0,2);C(x+3,.4,z,.32,.8,.32,cRed)});       // stop signs and hydrants
 if(lod>1&&t>80.5){const k=ss(80.5,80.7,t);       // one more delivery, for next time
  C(-52,.28*k,-6.4,.34*k,.56*k,.34*k,cDoor[1]);Q(-52,.66*k,-6.4,.3*k,.3*k,.3*k,[.8,.55,.42]);Q(-52,.56*k,-6.25,.26*k,.26*k,.14*k,cWht);K(-52,1.02*k,-6.4,.34*k,.6*k,.34*k,cRed);
  B(-50.4,.2*k,-6.2,.2,.28*k,.42,cBlk);Q(-50.4,.44*k,-6.44,.2,.2*k,.2,cBlk);B(-50.4,.32*k,-5.96,.04,.34*k,.04,cBlk);for(const i of[-1,1])K(-50.4+i*.06,.57*k,-6.44,.07,.1*k,.07,cBlk)}
 if(lod>1&&t>82)for(let k=0;k<3;k++){const x=100-(secs*11+k*71)%200;       // traffic, headlamps on
  G(x,0,-1.75,-PI/2,_=>{car(cCar[k+1]);for(const i of[-1,1])Q(i*.6,.62,2.16,.22,.16,.1,[1,.9,.7],13.5+.4*dusk);SP(0,.6,2.4,3*dusk,[.7,.6,.4])})}
 if(lod>0){
  [[-80,6.3],[-40,-6.3],[0,6.3],[40,-6.3],[80,6.3],[-30,-55.7],[10,-68.3],[50,-55.7]].map(([x,z])=>{const s=z>0||z<-60?-1:1;
   if(t>77.8-x/55){B(x,2.8,z,.14,5.6,.14,cDark);B(x,5.55,z+s*.7,.12,.12,1.5,cDark);B(x,5.46,z+s*1.3,.3,.08,.5,cWht,13+(t>86.5?.6:0));
    t>86.5&&(SP(x,5.2,z+s*1.3,4,[.9,.6,.3]),E(7,x,2.7,z+s*1.3,7,5.4,7,[.5,.33,.14]))}});
  for(const i of[-1,1])B(0,.5,i*98,216,.5,.8,cDark,3),B(bx,12.5,i*98,2.4,25,2.4,cYel,19);
  B(bx,25,0,3.4,2.4,198,cYel,8.6);
  if(lod>1){
   for(const z of[-78,-45,-16,16,40,80])B(bx,23,z,4.4,1.9,4.4,cDark,3);
   if(t<69.5&&t>66){B(bx,1.3,0,2.4,1.8,11,cDark,3);B(bx,12.5,0,.9,21,.9,cDark,3);C(bx-3.4,.75,0,1.4,1.4,8.6,cSteel,3,2);B(bx-2.2,1.6,0,2.6,.3,.5,cYel,19);
    for(let k=0;k<8;k++){const f=(secs*.5+k/8)%1;SP(bx-2-f*9,1+f*3,(hs(k)-.5)*9,3+f*5,sc([1,1,1],.3*(1-f)),.3*(1-f))}}
   if(t>74&&t<76){B(bx,7,0,.7,.7,196,cDark,3);for(let k=0;k<20;k++)SP(bx-3-hs(k+.1)*6,1+hs(k+.2)*6,-95+k*10+hs(k+floor(secs*9))*6,13,sc([.2,.5,.15],.3),.2)}}}
 else B(bx,25,0,3.4,2.4,198,cYel);
 pop()},
sSite=t=>{const bx=brX(t),e=ss(86,93,t);
 t<70?cam(bx-34,15,36,bx+8,0,-2,42,3):t<74?cam(bx+72,36,44,bx-6,2,-12,38,3.5):t<76?cam(-30+(t-74)*22,95,125,0,0,-8,36,4):
 t<78?cam(bx+40,5,2.2,bx-12,3.4,-1.5,46,3):t<80?cam(bx+50,24+(t-78)*14,40+(t-78)*8,bx-10,0,-6,40,4):
 t<82?cam(-36+(t-80)*10,24,46,-26+(t-80)*10,0,4,38,6):t<86?cam(-80+(t-82)*5,2.3,1.5,-20+(t-82)*5,3.4,-4,44,3.5):
 cam(mix(-60,-330,e)-(t-86)*2,mix(24,104,e),mix(-50,-190,e),mix(0,60,e),0,mix(0,40,e),46,mix(5,9,e));
 outside(ss(82,87.5,t));aoR=1.2;shR=min(shR,190);
 if(t>85)for(let k=0;k<11;k++)SP(-40-abs(k-5)*7+sin(k)*2,96+sin(secs*6+k)*.8-abs(k-5),-240+(t-85)*34+(k-5)*7,2.4+sin(secs*7+k),[0,0,0],.9);     // geese heading home
 if(t>70&&t<73.75){const k=.3*exp(-(t*16%1)*3);eye[1]-=k;tgt[1]-=k}                // each house lands with a bump
 grassX=t<74?-1e5:t<76?bx:1e5;
 NB(0,-.5,0,4e4,1,4e4,cGrass,10);
 for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)tile(i*200,j*200,t,i||j?1:2);
 // only these near tiles go into the shadow map; the 40 far tiles are one tile built once and copied
 sC=cnt.slice();tile(-600,-600,t,0);
 const c1=cnt.slice();
 for(let i=-3;i<4;i++)for(let j=-3;j<4;j++)if(max(abs(i),abs(j))>1&&i+j>-6)for(let k=0;k<6;k++){const b=buf[k],n=c1[k]-sC[k];
  b.copyWithin(cnt[k]*16,sC[k]*16,c1[k]*16);
  for(let q=0;q<n;q++)b[(cnt[k]+q)*16+3]+=(i+3)*200,b[(cnt[k]+q)*16+11]+=(j+3)*200;
  cnt[k]+=n}};
