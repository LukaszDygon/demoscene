var SONG=(()=>{
// THE PAISLEY DOOR: a four-piece, c. 1968, cut to tape. One scheduler for live play and for SONG.render().
// sections: bars, beats per bar, bpm at start, bpm at end
// 0 room 4/4 (clock, one organ)  1 the fall 7/4 E phrygian dominant  2 sea 4/4 swung D dorian  3 garden 6/8 G mixolydian
// 4 coast 4/4 E dorian, pushing  5 sun, half time, E mixolydian  6 home 4/4 D mixolydian: the opening figure, harmonised
const SEC=[[12,4,120,120],[10,7,138,138],[16,4,124,126],[20,3,120,120],[20,4,132,140],[12,4,132,132],[14,4,120,120]],
T=[0],NB=[],BT=[],SI=[],S0=[];let BARS=0;
SEC.map(([n,nb,b0,b1],si)=>{S0.push(BARS);for(let i=0;i<n;i++){const bt=60/(b0+(b1-b0)*i/n);NB.push(nb);BT.push(bt);SI.push(si);T.push(T[BARS++]+nb*bt)}});
const LEN=T[BARS]+6,
// the opening figure, four bars: beat, note, length
MOT=[[0,69,1.5,1.5,72,.5,2,74,2],[0,76,1,1,74,.5,1.5,72,.5,2,69,2],[0,67,1.5,1.5,69,.5,2,72,1,3,74,1],[0,69,3.6]],
// the snake-charmer line of the fall (7 beats)
L1=[0,76,1,1,77,.5,1.5,80,1.5,3,77,.5,3.5,76,.5,4,74,.5,4.5,76,1.5,6,71,1],L2=[0,81,1,1,80,.5,1.5,77,1.5,3,80,.5,3.5,81,.5,4,83,1,5,84,.5,5.5,83,.5,6,80,1],
// the sea tune
SM=[[0,69,1.5,1.5,71,.5,2,74,1,3,72,.5,3.5,69,.5],[0,71,1,1,67,1,2,69,2],[0,74,1.5,1.5,76,.5,2,77,1,3,76,.5,3.5,74,.5],[0,76,.5,.5,74,.5,1,71,1,2,72,.5,2.5,69,1.5]],
// the garden flute (3 beats)
FM=[[0,74,1.5,1.5,71,1,2.5,74,.5],[0,76,1.5,1.5,74,1.5],[0,77,1,1,76,.5,1.5,72,1,2.5,69,.5],[0,71,2,2,69,.5,2.5,67,.5]],
RV=[79,76,74,71,74,72,69,67],
SC=[64,67,69,71,73,74,76,79,81,83,86,88],PH=[64,65,68,69,71,72,74,76,77,80,81,83];
function setup(A,base){
 const SR=A.sampleRate,BAGS=[],M=Math;
 let bag=[],seed=11,gi=5,SWG=0;
 const keep=n=>(bag.push(n),n),
 rnd=()=>(seed=seed*16807%2147483647)/2147483647,
 hu=s=>(rnd()+rnd()+rnd()-1.5)*s,            // a player's timing, roughly gaussian
 G=(v,...to)=>{const g=keep(A.createGain());g.gain.value=v;to.map(n=>g.connect(n));return g},
 O=(ty,f,t,e,...to)=>{const o=keep(A.createOscillator());ty.length?o.type=ty:o.setPeriodicWave(ty);o.frequency.value=f;o.start(M.max(0,t));o.stop(e);to.map(n=>o.connect(n));return o},
 F=(ty,f,q,...to)=>{const n=keep(A.createBiquadFilter());n.type=ty;n.frequency.value=f;n.Q.value=q;to.map(x=>n.connect(x));return n},
 PN=(v,...to)=>{const n=keep(A.createStereoPanner());n.pan.value=v;to.map(x=>n.connect(x));return n},
 WS=(k,...to)=>{const n=keep(A.createWaveShaper()),c=new Float32Array(2048);for(let i=0;i<2048;i++){const x=i/1024-1;c[i]=M.tanh(k*x+(k>3?.2*k*x*x:0))}n.curve=c;n.oversample='2x';to.map(x=>n.connect(x));return n},
 pw=h=>A.createPeriodicWave(new Float32Array(h.length),new Float32Array(h)),
 mf=m=>440*2**((m-69)/12),
 E=(p,t,e,v,a=.006,r=.05)=>{e=M.max(t+a,e);p.setValueAtTime(0,t);p.linearRampToValueAtTime(v,t+a);p.setValueAtTime(v,e);p.linearRampToValueAtTime(0,e+r)},
 X=(p,t,v,d,a=.002)=>{p.setValueAtTime(0,t);p.linearRampToValueAtTime(v,t+a);p.setTargetAtTime(0,t+a,d)},
 nz=A.createBuffer(1,SR*2,SR);{const d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=rnd()*2-1}
 const N=(t,d,...to)=>{const s=keep(A.createBufferSource());s.buffer=nz;s.loop=!0;s.start(M.max(0,t),rnd());s.stop(t+d);to.map(n=>s.connect(n));return s},
 // ---- the desk: tape saturation, a compressor, tape flanging beside the dry path ----
 mk=A.createGain(),comp=A.createDynamicsCompressor();mk.gain.value=1.3;mk.connect(A.destination);comp.threshold.value=-15;comp.ratio.value=3.5;comp.attack.value=.015;comp.release.value=.22;comp.connect(mk);
 const END=base+LEN,tape=WS(1.4,comp),out=G(.3,tape),fd=A.createDelay(.05),fg=G(0,tape);out.connect(fd);fd.connect(fg);fd.delayTime.value=.0042;
 O('sine',.13,base,END,G(.0036,fd.delayTime));
 // spring reverb: a decaying hiss with the boing of a few dispersed chirps
 const cv=A.createConvolver(),ir=A.createBuffer(2,SR*2.4|0,SR);
 for(let c=0;c<2;c++){const d=ir.getChannelData(c);let lp=0,hp=0;
  for(let i=0;i<d.length;i++){const t=i/SR;let v=(rnd()*2-1)*M.exp(-t*2.7)*.5;
   for(let k=0;k<5;k++){const u=t-.031*k-.005*c-.012;if(u>0&&u<.06)v+=M.sin(6.283*(3800*u-26000*u*u))*M.exp(-u*45)*.6**k}
   lp+=(v-lp)*.45;hp+=(lp-hp)*.03;d[i]=lp-hp}}
 cv.buffer=ir;cv.connect(G(.5,out));
 // tape echo with a little wow
 const ed=A.createDelay(1),efb=G(.44,ed),eh=F('highpass',350,.5,efb,PN(.4,G(.75,out)));ed.connect(F('lowpass',2300,.5,eh));ed.delayTime.value=.37;
 O('sine',.6,base,END,G(.0014,ed.delayTime));
 // sends stay shut in the grey room and open with the door
 const rvS=G(0,cv),ecS=G(0,ed),bS=G(1,G(.5,cv),G(.4,ed)),
 // drums a little left, tambourine right, as a 1968 desk would have it
 DB=G(.95,PN(-.2,out),G(.13,rvS)),HP=F('highpass',7500,.7,DB),HC=F('highpass',3600,.5,PN(.25,out),G(.2,rvS)),TB=F('bandpass',8600,1.6,PN(.55,out),G(.15,rvS)),
 // combo organ: reedy wave, one shared vibrato, its own small speaker
 oP=PN(0,out,G(.3,rvS),G(.1,ecS)),OB=F('highpass',270,.7,F('lowpass',5200,.7,oP)),vib=G(7),
 WO=pw([0,1,.55,.6,.42,.3,.12,.22,.3,.1,.06,.12,.03,.08,0,.05,.12]),WB=pw([0,1,.7,.75,.6,.5,.3,.4,.5,.25,.2,.25,.15,.2,.1,.15,.25,0,.1,0,.1]),WF=pw([0,1,.28,.1,.04]),
 // guitar: fuzz, wah, cabinet
 gP=PN(0,G(.32,out),G(.06,rvS),G(.05,ecS)),cab=F('highpass',150,.7,F('lowpass',3700,.9,gP)),wah=F('bandpass',900,2.4,cab),GB=G(1,WS(10,wah,G(.3,cab))),gv=G(13),
 BB=F('lowpass',720,.8,G(.34,out)),
 // wordless voices: a saw through three formants
 vP=G(.9,PN(.15,out),G(.5,rvS)),VB=G(1,F('bandpass',760,5,vP),F('bandpass',1180,6,vP),F('bandpass',2850,7,G(.35,vP)));
 O('sine',6.3,base,END,vib);O('sine',5.3,base,END,gv);
 [[rvS.gain,1],[ecS.gain,1],[oP.pan,.45],[gP.pan,-.5]].map(([p,v])=>{p.setValueAtTime(0,base+T[11]);p.linearRampToValueAtTime(v,base+T[12])});
 /*DBG*/if(globalThis.MUTE)MUTE({DB,HC,TB,oP,gP,BB,vP,bS});/*END*/
 // ---- the players ----
 const org=(t,m,d,v=1,w=WO)=>{const g=G(0,OB),e=t+d,o=O(w,mf(m),t,e+.08,g);vib.connect(o.detune);E(g.gain,t,e,v*(w==WF?.14:.4),.008,.04);w==WF||N(t,.012,G(v*.06,OB));return o},
 // a palm dragged up the keys
 gls=(t,m,n,d,v=1)=>{const o=org(t,m,d,v,WB).frequency;o.setValueAtTime(mf(m),t);o.exponentialRampToValueAtTime(mf(n),t+d)},
 // things that live in the wood: a bird, a bubble
 bird=(t,m,v=1)=>{const g=G(0,bS,PN(rnd()-.5,G(.5,out)));[0,.09,.2].map((u,i)=>{const o=O('sine',mf(m),t+u,t+u+.1,g).frequency;o.setValueAtTime(mf(m+i*2),t+u);o.exponentialRampToValueAtTime(mf(m+7-i*3),t+u+.07);g.gain.setValueAtTime(v*.05,t+u);g.gain.setTargetAtTime(0,t+u+.04,.015)})},
 pop=(t,m,v=1)=>{const g=G(0,bS,G(.6,out)),o=O('sine',mf(m),t,t+.15,g).frequency;o.setValueAtTime(mf(m),t);o.exponentialRampToValueAtTime(mf(m+12),t+.05);X(g.gain,t,v*.07,.025)},
 gong=(t,v=1)=>{const g=G(0,DB);[1,1.48,2.09,2.77,3.6].map((h,i)=>O('sine',61*h,t,t+5,G(1/(1+i),g)));N(t,.5,F('lowpass',700,.5,G(.4,g)));X(g.gain,t,v*.4,1.1,.01)},
 // air rushing past: noise through a swept band
 woo=(t,d,a,b,v=1)=>{const f=F('bandpass',a,3,G(v*.5,HC)),g=G(0,f);N(t,d+.1,g);E(g.gain,t,t+d*.6,.5,d*.4,d*.4);f.frequency.setValueAtTime(a,t);f.frequency.exponentialRampToValueAtTime(b,t+d)},
 flu=(t,m,d,v=1)=>{org(t,m,d,v,WF);org(t+.01,m+12,d,v*.25,WF)},
 gtr=(t,m,d,v=1,bend=0,sus=.55)=>{const g=G(0,GB),e=t+d,f=mf(m);
  [O('sawtooth',f,t,e+.1,g),O('square',f*1.004,t,e+.1,G(.4,g))].map(o=>{if(bend){o.frequency.setValueAtTime(f*2**(-bend/12),t);o.frequency.exponentialRampToValueAtTime(f,t+.14)}if(d>.3)gv.connect(o.detune)});
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.setTargetAtTime(v*sus,t+.004,.15);g.gain.setTargetAtTime(0,e,.02)},
 // feedback: the note blooms into its octave and fifth
 fbk=(t,m,d,v=1)=>{const g=G(0,GB),f=mf(m);[1,2,3].map(h=>{const o=O('sine',f*h,t,t+d+.3,G(h>1?.5:1,g));gv.connect(o.detune)});
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*.7,t+d*.6);g.gain.setTargetAtTime(0,t+d,.08)},
 wa=(t,d,a=520,b=2100)=>{const f=wah.frequency;f.setValueAtTime(a,t);f.exponentialRampToValueAtTime(b,t+d*.5);f.exponentialRampToValueAtTime(a,t+d)},
 bas=(t,m,d,v=1)=>{const g=G(0,BB),f=mf(m),e=t+d;O('triangle',f,t,e+.1,g);O('sine',f,t,e+.1,G(.8,g));O('sawtooth',f,t,e+.1,G(.13,g));
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*.5,t+.01);g.gain.setTargetAtTime(v*.32,t+.01,.12);g.gain.setTargetAtTime(0,e,.03)},
 bel=(t,m,v=1)=>{const g=G(0,out,bS),f=mf(m);O('sine',f,t,t+3,g);O('sine',f*2.76,t,t+1,G(.3,g));O('sine',f*5.4,t,t+.4,G(.15,g));X(g.gain,t,v*.13,.45)},
 vox=(t,m,d,v=1)=>{const g=G(0,VB),e=t+d,o=O('sawtooth',mf(m),t,e+.4,g);vib.connect(o.detune);E(g.gain,t,e,v*.5,.22,.35)},
 // tape run backwards: the note swells out of nothing and stops dead
 rev=(t,m,d,v=1)=>{const g=G(0,cab,G(.4,rvS)),o=O('sawtooth',mf(m),t,t+d+.05,g);gv.connect(o.detune);g.gain.setValueAtTime(5e-4,t);g.gain.exponentialRampToValueAtTime(v*.32,t+d);g.gain.linearRampToValueAtTime(0,t+d+.015)},
 swell=(t,d,v=1)=>{const g=G(0,HC);N(t,d+.05,g);g.gain.setValueAtTime(5e-4,t);g.gain.exponentialRampToValueAtTime(v*.25,t+d);g.gain.linearRampToValueAtTime(0,t+d+.02)},
 kick=(t,v=1)=>{const g=G(0,DB),o=O('sine',120,t,t+.4,g),c=G(0,DB);o.frequency.setValueAtTime(128,t);o.frequency.exponentialRampToValueAtTime(52,t+.09);X(g.gain,t,v*.85,.075);
  N(t,.03,F('lowpass',1800,.5,c));X(c.gain,t,v*.25,.006)},
 snr=(t,v=1)=>{const g=G(0,DB),b=G(0,DB),o=O('triangle',196,t,t+.2,b);N(t,.4,F('bandpass',2300,.6,g),F('highpass',5000,.5,G(.5,g)));X(g.gain,t,v*.42,.045+.045*v);
  o.frequency.setValueAtTime(235,t);o.frequency.exponentialRampToValueAtTime(175,t+.06);X(b.gain,t,v*.33,.04)},
 hat=(t,v=1,d=.028)=>{const g=G(0,HP);N(t,d*7+.05,g);X(g.gain,t,v*.14,d)},
 rid=(t,v=1)=>{const g=G(0,HP);N(t,1,F('bandpass',5600,1.2,g));O('square',3220,t,t+.5,G(.05,g));O('square',4830,t,t+.5,G(.04,g));X(g.gain,t,v*.2,.16)},
 tom=(t,m,v=1)=>{const g=G(0,DB),f=mf(m),o=O('sine',f,t,t+.7,g);o.frequency.setValueAtTime(f*1.5,t);o.frequency.exponentialRampToValueAtTime(f,t+.07);X(g.gain,t,v*.6,.11);N(t,.06,F('lowpass',1200,.5,G(.2,g)))},
 tm=m=>(t,v)=>tom(t,m,v),shk=(t,v)=>hat(t,v*.45,.012),
 crash=(t,v=1)=>{const g=G(0,HC);N(t,2.6,g);X(g.gain,t,v*.2,.55,.004)},
 tamb=(t,v=1)=>{const g=G(0,TB);N(t,.25,g);g.gain.setValueAtTime(0,t);[0,.012,.025].map((o,i)=>{g.gain.setValueAtTime(v*.11*(1-.3*i),t+o);g.gain.setTargetAtTime(0,t+o+.001,i>1?.03:.01)})},
 tick=(t,hi,v=1,...to)=>{const g=G(0,out,...to);N(t,.06,F('bandpass',hi?2900:2150,8,g));X(g.gain,t,v*1.8,.007,.001)},
 // a line of [beat, note, length]; a pattern string, one char per step (x hit, o softer, g ghost)
 line=(fn,t,bt,L,tr=0,v=1,...x)=>{for(let i=0;i<L.length;i+=3)fn(t+(L[i]+(L[i]%1==.5?SWG:0))*bt+hu(.008),L[i+1]+tr,L[i+2]*bt*.92,v*(.85+.3*rnd()),...x)},
 pat=(fn,t,st,s,v=1,lag=0)=>{for(let i=0;i<s.length;i++){const c=s[i];if(c!='.')fn(t+(st.call?st(i):i*st)+lag+hu(.006),v*(c=='x'?1:c=='o'?.6:.25)*(.85+.3*rnd()))}},
 // a wandering solo over a scale: repeats, rests, bends
 solo=(t,n,st,sc,v=1)=>{wa(t,n*st/2);wa(t+n*st/2,n*st/2,700,2600);for(let i=0;i<n;){const r=rnd(),l=r<.22?2:r<.3?3:1;gi=M.max(0,M.min(sc.length-1,gi+(rnd()*5|0)-2));
  if(rnd()>.13)gtr(t+i*st+hu(.009),sc[gi],l*st*.95,v,r>.72?2:0,.6);i+=l}};
 function bar(b,t){
  const si=SI[b],k=b-S0[si],bt=BT[b],e8=bt/2,s16=bt/4,sw=i=>(i>>1)*bt+(i&1)*bt*.64;
  SWG=si==2?.14:0;
  if(!si){
   // ---- the grey room: a clock, rain, one organ note, in mono ----
   tick(t,1,.5);tick(t+2*bt,0,.4);
   const g=G(0,out);N(t,4*bt+.4,F('bandpass',3200,.4,g));E(g.gain,t,t+4*bt,.014,.2,.25);
   if(k>1)org(t,50,4*bt,.2+.02*k,WF);
   if(k>3&&k<8)line(org,t,bt,MOT[k-4],0,.3);
   if(k==6)bel(t,81,.8),bel(t+2.5*bt,88,.5);
   if(k>7)line(org,t,bt,MOT[k&1],0,.36),bas(t,38,3.5*bt,.5),org(t,57,4*bt,.2,WF),k&1&&bel(t+3*bt,k>9?93:86,.4);
   if(k>9)org(t,60,4*bt,.25,WF),org(t,64,4*bt,.2+.1*(k-10),WF);
   if(k>10)woo(t+2*bt,2*bt,300,2400,.8),swell(t,4*bt,1.2),rev(t+bt,64,3*bt,.9),rev(t+2*bt,71,2*bt,.7),pat(snr,t+3*bt,s16,'ggox',.9),pat(tm(45),t+2.5*bt,s16,'go'),[0,1,2,3].map(i=>tick(t+(2+i*.5)*bt+hu(.004),1,.5+.1*i,rvS))}
  else if(si<2){
   // ---- the fall: a riff in 7 (4+3), E phrygian dominant ----
   const v=k%4==2,R=[0,0,1,0,4,5,4,1,0,7,8,v?10:7,v?12:5,v?10:4],so=k>5;
   R.map((n,i)=>{const u=t+i*e8+hu(.006);bas(u,40+n,e8*.9,i%8?.8:1);so||gtr(u+.006,52+n,e8*.85,1)});
   so?solo(t,14,e8,PH,1):(wa(t,4*bt),wa(t+4*bt,3*bt));
   [0,4].map(q=>[64,68,71,74,q?77:76].map(m=>org(t+q*bt+hu(.01),m,bt*(q?.5:.8),.5)));
   if(k>1&&k<6)line(org,t,bt,k&1?L2:L1,0,.95,WB);
   if(so)org(t,88,7*bt,.25,WB),org(t,k&1?89:92,7*bt,.2,WB);
   pat(kick,t,e8,'x....x..x..x..');pat(snr,t,e8,'..x...x...x..g',1,.008);pat(rid,t,e8,'xoxoxoxoxoxoxo',.75);pat(tamb,t,e8,'..x...x...x...');
   k%4||crash(t,.9);k||gls(t,52,88,1.2,.5);k%3>1&&woo(t+4*bt,3*bt,2600,400,.5);
   if(k&1)pat(tm(k>8?41:48),t+11*e8,s16,'xoxxox',.9),pat(snr,t+12.5*e8,s16,'gox');
   if(k>8)swell(t+3*bt,4*bt,1)}
  else if(si<3){
   // ---- the paisley sea: a swung two-chord vamp, D dorian ----
   const g7=k&1,ch=g7?[65,67,71]:[65,69,72],B=g7?[43,0,50,47,43,0,45,48]:[38,0,45,48,50,0,48,45],f=k%4>2;
   if(f)B[5]=g7?47:52,B[6]=g7?48:53,B[7]=g7?49:55;
   B.map((m,i)=>m&&bas(t+sw(i)+hu(.008),m,(B[i+1]?.9:1.7)*e8,i?.8:1));
   [1,3,5,7].map(i=>ch.map(m=>org(t+sw(i)+hu(.012),m,.11,i&2?.35:.55)));
   if(k>3&&k<12)line(org,t,bt,SM[k%4],0,.95,WB);
   if(k>11)line(org,t,bt,SM[k%2*2],12,.7,WB);
   if(k>7&&k<12)wa(t,2*bt),wa(t+2*bt,2*bt),line(gtr,t+.02,bt,SM[k%4],-12,1,0,.5);
   else{wa(t,2*bt,450,1900);wa(t+2*bt,2*bt,450,1900);pat((u,v)=>gtr(u,ch[rnd()*3|0]-(rnd()<.3?12:0),.035,v),t,i=>sw(i>>1)+(i&1)*bt*(i&2?.18:.32),'x.xgx.xxg.xgx.xx')}
   pat(kick,t,sw,g7?'x..x.x..':'x..x..x.');pat(snr,t,sw,'..x...x.',1,.01);rnd()<.6&&snr(t+1.82*bt,.2);rnd()<.5&&snr(t+3.82*bt,.22);
   pat(hat,t,sw,'xoxoxoxo',.8);g7&&hat(t+sw(7),.6,.11);pat(tamb,t,sw,'o.x.o.x.');pat(shk,t,i=>sw(i>>1)+(i&1)*bt*(i&2?.18:.32),'gogxgogxgogxgogx');
   if(k>7)bird(t+(1+rnd()*2)*bt,84+(rnd()*8|0),.8),pop(t+rnd()*3*bt,72+(rnd()*12|0)),k&1&&bird(t+3.3*bt,91,.6);
   k%4||k&&crash(t,.8);f&&pat(tamb,t+3*bt,bt/8,'gggggooo',.9);
   if(f)[0,1,2,3,4,5].map(i=>(i<3?snr:tom)(t+(2+i/3)*bt+hu(.006),i<3?.5+.2*i:52-i*2,.9)),k>12&&(swell(t,4*bt,.9),fg.gain.setTargetAtTime(.55,t,1))}
  else if(si<4){
   // ---- the garden: 6/8, G mixolydian, flute and voices; then the tape runs backwards ----
   const r=k%4==2?53:55,back=k>11&&k<16,bld=k>15;
   vib.gain.setTargetAtTime(back?16:10,t,.3);k%3||bird(t+bt,88+k%5,.5);
   if(back){
    rev(t,RV[2*k-24],1.5*bt,1);rev(t+1.5*bt,RV[2*k-23],1.5*bt,.9);rev(t,RV[2*k-24]-12,3*bt,.5);swell(t+bt,2*bt,.6);
    org(t,55,3*bt,.3,WF);org(t,62,3*bt,.25,WF);[67,71,74].map(m=>vox(t,m,3*bt,.4));{const g=G(0,VB);O('sawtooth',mf(RV[2*k-23]+12),t,t+3*bt,g);g.gain.setValueAtTime(5e-4,t);g.gain.exponentialRampToValueAtTime(.5,t+2.9*bt);g.gain.linearRampToValueAtTime(0,t+3*bt)}k&1&&bel(t+2*bt,91-k,.4)}
   else{
    [0,7,12,16,12,7].map((n,i)=>org(t+i*e8+hu(.008),r+n,e8*1.15,i%3?.4:.55,WF));
    bas(t+hu(.008),bld?[43,45,47,47][k-16]:r-12,1.4*bt,.9);bas(t+1.5*bt+hu(.008),bld?50:r-5,1.2*bt,.7);
    if(k>3&&k<12)line(flu,t,bt,FM[k%4],k>7&&k%4<2?5:0,1.5);
    if(k>7)vox(t,r+12,3*bt,.45),vox(t,r+19,3*bt,.35);
    kick(t+hu(.006),.6);snr(t+1.5*bt+hu(.006)+.008,.22);pat(hat,t,e8,'xgoogo',.6);tamb(t+1.5*bt,.5);
    if(bld)pat(tm(43),t,e8,'xoxoxo',.25+.2*(k-16)),k>18&&(pat(snr,t+1.5*bt,s16,'gggooox',1),swell(t,3*bt,1.1),[0,1,2,3,4,5].map(i=>org(t+i*e8,71+i*2,e8,.5,WB)),fg.gain.setTargetAtTime(0,t,.4))}}
  else if(si<5){
   // ---- the coast: E dorian, driving; the guitar takes it, and the band pushes into the sun ----
   const a7=k>>1&1,r=a7?45:40,ch=a7?[57,61,64,67]:[59,62,64,67],bld=k>15,BR=k&1?[0,0,12,0,10,7,5,3]:[0,0,12,0,3,5,7,10];
   BR.map((n,i)=>{const u=t+i*e8+hu(.006),m=bld?[40,42,43,45,47,49,50,51][2*k-32+(i>>2)]:r+n;bas(u,m,e8*.9,i%4?.8:1);k<4&&(gtr(u+.005,m+12,e8*.8),gtr(u+.005,m+19,e8*.8,.7))});
   if(k<4)wa(t,2*bt),wa(t+2*bt,2*bt);
   else if(bld)wa(t,4*bt,600,2900),pat((u,v)=>gtr(u,76+2*k-32+(seed&1)*3,s16*.9,v),t,s16,'xoxoxoxoxoxoxoxo');
   else solo(t,k%4>1?16:8,k%4>1?s16:e8,SC,1),k%4||fbk(t,k>7?83:76,3.5*bt,.8);
   ch.map(m=>org(t+hu(.01),m,3.8*bt,.4+.12*bld,WB));[3,7].map(i=>ch.map(m=>org(t+i*e8+hu(.01),m+12,.1,.4)));
   pat(kick,t,e8,k&1?'x..x..x.':'x.x...x.');pat(snr,t,e8,'..x...x.',1,.006);rnd()<.5&&snr(t+1.75*bt,.2);rnd()<.5&&snr(t+3.25*bt,.2);
   pat(rid,t,e8,'xoxoxoxo',.8);pat(tamb,t,s16,'oxgxoxgxoxgxoxgx',.55);pat(shk,t,s16,'xgogxgogxgogxgog');k||vib.gain.setTargetAtTime(7,t,.1);
   k%4||crash(t,1);k%4>2&&pat(tamb,t+3*bt,bt/8,'gggggooo',.9);
   if(bld)pat(snr,t,k>17?s16:e8,k>17?'ogogogogogogogox':'oooooooo',.35+.2*(k-16)),k>18&&(swell(t,4*bt,1.3),gls(t,64,88,4*bt,.6),woo(t,4*bt,300,3200,.9));
   else if(k%4>2)pat(snr,t+3*bt,s16,'xgxx',.9),pat(tm(50),t+2*bt,s16,'x.ox'),pat(tm(43),t+3.5*bt,s16,'xx')}
  else if(si<6){
   // ---- the sun: half time, E mixolydian; the opening figure on the fuzz guitar ----
   if(k<6){
    fg.gain.setTargetAtTime(.5,t,.5);
    [52,59,64,66,68].map(m=>org(t,m,4*bt,.3+.05*k,k>2?WB:WF));bas(t,40,3.8*bt,.8);
    pat(rid,t,e8,'ogogogog',.3+.06*k);pat(tamb,t,s16,'g.g.g.g.g.g.g.g.',.6);
    fbk(t+(k&1)*2*bt,[83,88,86,91][k%4],2.6*bt,.45);vib.gain.setTargetAtTime(12,t,.5);k||gong(t,.5);
    if(k>1)vox(t,64,4*bt,.4),vox(t,71,4*bt,.4);
    bel(t+bt,[88,83,80,76][k%4],.45);bel(t+3*bt,[92,88,83,80][k%4],.35);
    if(k>4)bel(t+2*bt,88,1),bel(t+2*bt+.09,92,.8),swell(t+2*bt,2*bt,1.3),pat(tm(45),t+3*bt,s16,'goxx')}
   else if(k<10){
    const r=[40,38,45,40][k-6];fg.gain.setTargetAtTime(.25,t,.3);
    k>6||(gong(t,1),gls(t,52,76,.5,.6));kick(t,1.1);crash(t,1.1);snr(t+2*bt+.01,1.25);kick(t+1.5*bt,.7);kick(t+3.5*bt,.8);pat(tamb,t,e8,'oxoxoxox',.7);pat(rid,t,e8,'xoxoxoxo',.6);
    pat(tm(k&1?48:43),t+3*bt,s16,k&1?'x.xx':'xxox',.9);
    bas(t,r,3.3*bt,1);bas(t+3.5*bt,r+12,.4*bt,.8);
    [12,19,24,28,31].map(n=>org(t+hu(.01),r+n,3.8*bt,.5,WB));[24,28,31].map(n=>vox(t,r+n,3.8*bt,.5));
    wa(t,4*bt,700,2400);line(gtr,t,bt,MOT[k-6],14,1,0,.75)}
   else if(k<11){
    fg.gain.setTargetAtTime(0,t+2,1);kick(t,1);crash(t,1);bas(t,38,7*bt,.9);[50,57,62,66,69].map(m=>org(t+hu(.01),m,7*bt,.45,WB));
    [62,66,69].map(m=>vox(t,m,6*bt,.45));fbk(t,81,6*bt,.5);org(t+6*bt,69,2*bt,.5)}}
  else{
   // ---- home: the clock again, and the opening figure with everyone behind it ----
   const CH=[[38,57,62,66],[36,55,60,64],[31,55,59,62],[38,57,62,66]][k%4],fin=k>11,full=k>7;
   k||vib.gain.setTargetAtTime(7,t,.1);
   tick(t,1,.3,bS);tick(t+2*bt,0,.25,bS);
   if(!fin){
    line(org,t,bt,MOT[k%4],k>3?12:0,.8,k>3?WB:WO);line(org,t,bt,MOT[k%4].map((x,i)=>i%3==1?x-(x%12==4?4:3):x),k>3?12:0,.5);
    if(k>1){
     CH.map((m,i)=>i&&org(t+hu(.01),m,3.8*bt,.3,WF));
     [0,3,4,7].map(i=>bas(t+i*e8+hu(.008),CH[0]+(i==4?7:i==7?5:0),(i&1?.9:2.6)*e8,i?.7:.9));
     pat(kick,t,e8,'x..x.x..',.7);pat(snr,t,e8,'..x...x.',full?.8:.5,.01);pat(hat,t,e8,'xoxoxoxo',.6);pat(tamb,t,full?s16:e8,full?'g.x.g.x.g.x.g.x.':'..x...x.',.8);
     if(k>3)[0,1,2,3,4,5,6,7].map(i=>bel(t+i*e8+hu(.008),CH[1+i%3]+12,.22));
     if(full)[1,3].map(i=>[0,.012,.021].map(u=>snr(t+i*bt+u+hu(.004),.16))),[1,2,3].map(i=>vox(t,CH[i]+12,3.8*bt,.4)),k%4||crash(t,.8),line(flu,t,bt,[0,CH[3]+12,1.5,1.5,CH[2]+12,.5,2,CH[1]+24,2],0,.9),pat(shk,t,s16,'xgogxgogxgogxgog');
     if(k%4>2)pat(tm(48),t+3*bt,s16,'x.ox',.7),pat(snr,t+3.5*bt,s16,'gx',.7)}}
   else{
    const c=k>12?[38,57,62,66,69]:[31,55,59,62,67];
    k>12||(kick(t,.8),crash(t,.6));
    c.map((m,i)=>{if(i){const o=org(t+hu(.012),m,(k>12?7:3.9)*bt,.4,WB).detune;k>12&&(o.setValueAtTime(0,t+4*bt),o.linearRampToValueAtTime(-500,t+7.2*bt))}else bas(t,m,(k>12?6:3.8)*bt,.9)});
    k>12&&[62,66,69,74,78,81,86].map((m,i)=>bel(t+i*bt*.75,m,.5-.04*i))}
   if(b==BARS-1)[4,6,8,10].map(i=>tick(t+i*bt,i&2?0:1,.3-.02*i,bS))}}
 function sched(b){bag=[];
  for(let i=0;i<b;i++)if(BAGS[i]&&T[i+1]<T[b]-5){BAGS[i].map(n=>n.disconnect());BAGS[i]=0}   // prune what has rung out
  BAGS[b]=bag;bar(b,base+T[b])}
 bag=[];sched.out=comp;return sched}
// live: schedule each bar ~1.2 s before it plays, so the sound starts within a second of the click
function live(A,from=0){const base=A.currentTime+.15-from,sched=setup(A,base);let b=0;while(T[b]<from-.001)b++;
 const tick=()=>{while(b<BARS&&base+T[b]<A.currentTime+1.2)sched(b++)};tick();const iv=setInterval(tick,100);
 return{base,stop(){clearInterval(iv);sched.out.disconnect()}}}
// offline: the same code, bars injected through suspend() so the graph stays small
function render(){const SR=44100,A=new OfflineAudioContext(2,SR*LEN|0,SR),sched=setup(A,0);sched(0);
 for(let b=1;b<BARS;b++)A.suspend(((T[b]-.5)*SR/128|0)*128/SR).then(()=>{sched(b);A.resume()});
 return A.startRendering()}
return{live,render,T,BAR:2,BARS,LEN}})();
