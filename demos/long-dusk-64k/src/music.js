var SONG=(()=>{
// LONG DUSK: liquid drum & bass, 172 BPM, just-intonation chords from the harmonic series.
const BPM=172,BAR=240/BPM,BARS=136,LEN=BARS*BAR+6,Q=BAR/16,F=43.65,M=Math;
// voicings (ratios over the chord root): septimal minor, major 9, minor 9, harmonic dominant
const VM=[1,7/6,3/2,7/4,9/4],VJ=[1,5/4,3/2,15/8,9/4],Vm=[1,6/5,3/2,9/5,9/4],VH=[1,5/4,3/2,7/4,9/4,11/4];
// progressions: [root ratio over F1, voicing], two bars per chord
const PA=[[1,VM],[4/5,VJ],[4/3,Vm],[3/2,VH]],PB=[[1,VM],[6/5,VJ],[7/8,VH],[4/5,VJ]],PC=[[1,VM],[4/5,VJ],[6/5,VJ],[3/2,VH]];
// lead melody in partials of F2 (87 Hz): the ribbonwing song
const LTN=[62.5,65.25,67.75,69.5,71.6,74.25,76.9],MEL=[8,7,6,7,9,8,7,6,10,9,8,9,11,10,12,8],ML2=[12,11,10,9,10,12,14,12,11,10,9,8,9,10,8,7];
const sst=(a,b,x)=>(x=M.min(M.max((x-a)/(b-a),0),1),x*x*(3-2*x)),sec=b=>b<16?0:b<32?1:b<64?2:b<80?3:b<112?4:b<128?5:6;
function setup(A,base){
 const SR=A.sampleRate;let bag=[];const BAGS=[],keep=n=>(bag.push(n),n);
 const G=(v,...to)=>{const g=keep(A.createGain());g.gain.value=v;to.forEach(n=>g.connect(n));return g};
 const O=(type,f,t,end)=>{const o=keep(A.createOscillator());o.type=type;o.frequency.value=f;o.start(t);o.stop(end);return o};
 const BQ=(type,f,q,...to)=>{const b=keep(A.createBiquadFilter());b.type=type;b.frequency.value=f;b.Q.value=q;to.forEach(n=>b.connect(n));return b};
 let sd=7;const R=()=>(sd=sd*16807%2147483647)/2147483647;
 // ---- master chain ----
 const comp=A.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=3;comp.knee.value=12;comp.attack.value=.006;comp.release.value=.22;comp.connect(A.destination);
 const out=G(1,comp),master=G(.55,out);
 // reverb: generated stereo IR
 const rv=A.createConvolver(),IL=SR*3.4|0,ir=A.createBuffer(2,IL,SR);
 for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<IL;i++)d[i]=(R()*2-1)*M.pow(1-i/IL,2.2)*M.exp(-i/SR*1.3)}
 rv.buffer=ir;const rvo=G(.5,master);rv.connect(rvo);
 // dotted-eighth delay with a darkening loop
 const dl=A.createDelay(1);dl.delayTime.value=3*Q;const fb=G(.4),dlp=BQ('lowpass',2600,.5,fb);dl.connect(dlp);fb.connect(dl);dl.connect(G(.6,master));dl.connect(G(.5,rv));
 // noise source buffer
 const nb=A.createBuffer(1,SR*2,SR),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=R()*2-1;
 const N=(t,d)=>{const s=keep(A.createBufferSource());s.buffer=nb;s.loop=true;s.start(t,R()*1.5);s.stop(t+d);return s};
 // ---- the break: one bar rendered once, then chopped ----
 const L=M.round(BAR*SR),mkB=(HT,oh)=>{const bb=A.createBuffer(1,L,SR),d=bb.getChannelData(0),
  hit=(st,ty,v)=>{let o=M.round((st+(st&1)*.13)*Q*SR),lp=0,l2=0,ph=0;
  for(let i=0;i<SR*.45;i++){const t=i/SR,n=R()*2-1;let s;
   if(!ty){ph+=6.283*(47+120*M.exp(-t*30))/SR;s=M.sin(ph)*M.exp(-t*7)*1.2+(t<.003?n*.6:0)}
   else if(ty<2){ph+=6.283*(185+60*M.exp(-t*50))/SR;lp+=(n-lp)*.4;l2+=(lp-l2)*.08;s=M.sin(ph)*M.exp(-t*25)*.7+(lp-l2)*M.exp(-t*(v<.5?34:12))*1.1}
   else{lp+=(n-lp)*.55;s=(n-lp)*M.exp(-t*(ty<3?75:13))*.5}
   d[(o+i)%L]+=s*v}};
  HT.forEach(h=>hit(...h));for(let s=0;s<16;s++)if(!oh.includes(s))hit(s,2,s&1?.22:.5);oh.forEach(s=>hit(s,3,.35));
  const c=Float32Array.from(d);let lp=0;for(let i=0;i<L;i++){lp+=(c[i]+.28*c[(i+L-1123)%L]+.2*c[(i+L-1931)%L]+.13*c[(i+L-2777)%L]-lp)*.55;d[i]=M.tanh(lp*1.5)*.75}return bb},
  // two breaks: a laid-back one for the first half, a busier one for the night
  B1=mkB([[0,0,1],[10,0,.85],[4,1,1],[12,1,1],[7,1,.3],[9,1,.22],[14,1,.34],[15,1,.2],[2,1,.12]],[6]),
  B2=mkB([[0,0,1],[10,0,.8],[7,0,.4],[4,1,1],[12,1,1],[3,1,.16],[6,1,.24],[9,1,.3],[11,1,.18],[14,1,.4],[15,1,.26]],[2,10]);
 // ---- buses ----
 const bbus=G(0),blp=BQ('lowpass',500,.7),bhp=BQ('highpass',20,.7,blp),sat=keep(A.createWaveShaper());
 {const k=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/512-1;k[i]=M.tanh(x*1.8)}sat.curve=k}
 bbus.connect(bhp);blp.connect(sat);sat.connect(master);sat.connect(G(.08,rv));
 const kb=G(.9,master),sb=G(1,master),pb=BQ('lowpass',1100,.6),pg=G(1,master,rv),ky=G(1,master),cb=G(1,master);
 pb.connect(pg);ky.connect(G(.35,rv));ky.connect(G(.25,dl));cb.connect(G(.8,rv));cb.connect(G(.5,dl));
 const lfo=O('sine',.06,base,base+LEN),lg=G(450,pb.frequency);lfo.connect(lg);
 for(const[k,dt,r]of[[-.7,.017,.31],[.7,.023,.43]]){const dl2=A.createDelay(.05),p=A.createStereoPanner();dl2.delayTime.value=dt;p.pan.value=k;O('sine',r,base,base+LEN).connect(G(.004,dl2.delayTime));pg.connect(dl2);dl2.connect(p);p.connect(G(.45,master,rv))}
 // wind
 const wn=N(base,LEN),wf=BQ('bandpass',600,.8),wg=G(0,master,rv);wn.connect(wf);wf.connect(wg);
 const env=(p,t,a,v,s,r)=>{p.setValueAtTime(0,t);p.linearRampToValueAtTime(v,t+a);p.setValueAtTime(v,t+s);p.linearRampToValueAtTime(0,t+s+r)};
 // ---- instruments ----
 const brk=(t,mp,rate,v,bb)=>{for(let i=0;i<16;){let j=i+1;while(j<16&&mp[j]==mp[j-1]+1)j++;
   const s=keep(A.createBufferSource()),g=G(0,bbus),t0=t+i*Q,du=(j-i)*Q;s.buffer=bb;s.playbackRate.value=rate;s.connect(g);
   g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(v,t0+.002);g.gain.setValueAtTime(v,t0+du-.006);g.gain.linearRampToValueAtTime(0,t0+du);
   s.start(t0,mp[i]*Q);s.stop(t0+du+.01);i=j}};
 const duck=(t,g,lo)=>{g.gain.setValueAtTime(lo,t);g.gain.linearRampToValueAtTime(1,t+.2)};
 const kick=(t,v)=>{const o=O('sine',160,t,t+.5),g=G(0,kb);o.connect(g);o.frequency.setValueAtTime(170,t);o.frequency.exponentialRampToValueAtTime(44,t+.08);
   g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.42);duck(t,sb,.2);duck(t,pg,.65)};
 const snr=(t,v)=>{const s=N(t,.25),f=BQ('bandpass',1900,.9),g=G(0,kb,rv);s.connect(f);f.connect(g);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);
   const o=O('triangle',210,t,t+.12),h=G(0,kb);o.connect(h);h.gain.setValueAtTime(v*.8,t);h.gain.exponentialRampToValueAtTime(.001,t+.1)};
 const hat=(t,v,dc)=>{const s=N(t,dc+.05),f=BQ('highpass',7500,.7),g=G(0,kb);s.connect(f);f.connect(g);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+dc)};
 const sub=(t,f,du,v)=>{const o=O('sine',f,t,t+du+.1),o2=O('sine',f*2,t,t+du+.1),g=G(0,sb);o.connect(g);o2.connect(G(.14,g));env(g.gain,t,.02,v,du-.06,.05)};
 const pad=(t,f,du,v)=>{for(const k of[-1,1]){const o=O('sawtooth',f*(1+k*.004),t,t+du+2.2),p=keep(A.createStereoPanner()),g=G(0,p);p.pan.value=k*.45;p.connect(pb);o.connect(g);env(g.gain,t,1,v,du,1.9)}};
 // a choir of 'aah' formants for the night waking up
 const choir=(t,f,du,v)=>{const g=G(0,cb),s=G(1);[[720,7,1],[1150,9,.5],[2500,10,.18]].forEach(([fq,q,a])=>s.connect(BQ('bandpass',fq,q,G(a,g))));
  for(const k of[.996,1.004])O('sawtooth',f*k,t,t+du+2).connect(s);env(g.gain,t,du*.4,v,du*.6,du>1?1.6:.12)};
 const key=(t,f,v,dc)=>{const c=O('sine',f,t,t+3),m=O('sine',f,t,t+3),m2=O('sine',f*7,t,t+.4),mg=G(0,c.frequency),g=G(0,ky);m.connect(mg);m2.connect(G(f*.4,c.frequency));c.connect(g);
   mg.gain.setValueAtTime(f*1.7,t);mg.gain.exponentialRampToValueAtTime(f*.04,t+.5*dc);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0006,t+2.6*dc)};
 // creature call: FM chirp with warble, panned
 const call=(t,f0,f1,du,v,pn,sus)=>{const o=O('sine',f0,t,t+du+.05),m=O('sine',f0*2,t,t+du+.05),w=O('sine',19+R()*8,t,t+du+.05),p=keep(A.createStereoPanner()),g=G(0,p);
   p.pan.value=pn;p.connect(cb);m.connect(G(f0*.7,o.frequency));w.connect(G(f0*.025,o.frequency));o.connect(g);
   for(const[q,k]of[[o,1],[m,2]]){q.frequency.setValueAtTime(f0*k,t);q.frequency.exponentialRampToValueAtTime(f1*k,t+du*(sus?.3:1))}
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+M.min(.03,du*.2));if(sus)g.gain.setValueAtTime(v,t+du*.6);g.gain.exponentialRampToValueAtTime(.001,t+du)};
 const chirps=(t,f,v)=>{const pn=R()*1.4-.7;call(t,f*7/4,f*2,.11,v,pn);call(t+2*Q,f*7/4,f*2,.11,v*.8,pn);call(t+4*Q,f*9/4,f*3/2,.55,v,pn)};
 // the drifter: formant moan
 const moan=(t,f0,f1,du,v)=>{const g=G(0,cb),bp=BQ('bandpass',260,5,g);for(const k of[1,1.007,.5]){const o=O('sawtooth',f0*k,t,t+du);o.frequency.linearRampToValueAtTime(f1*k,t+du);o.connect(bp)}
   bp.frequency.setValueAtTime(240,t);bp.frequency.linearRampToValueAtTime(820,t+du*.45);bp.frequency.linearRampToValueAtTime(300,t+du);env(g.gain,t,du*.35,v,du*.4,du*.25)};
 // warm reese: detuned saws an octave over the sub, lowpassed, breathing filter
 const reese=(t,f,du,v)=>{const g=G(0,sb),lp=BQ('lowpass',300,4,g);for(const k of[.993,1.007])O('sawtooth',f*k,t,t+du+.1).connect(lp);
   lp.frequency.setValueAtTime(220,t);lp.frequency.linearRampToValueAtTime(620,t+du*.5);lp.frequency.linearRampToValueAtTime(260,t+du);env(g.gain,t,.03,v,du-.08,.06)};
 // hand drum: FM tom with a pitch drop
 const tom=(t,f,v)=>{const o=O('sine',f*1.6,t,t+.35),m=O('sine',f*2.3,t,t+.1),g=G(0,kb,rv);m.connect(G(f*1.5,o.frequency));o.connect(g);o.frequency.exponentialRampToValueAtTime(f,t+.06);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.3)};
 const tw=(t,f,v)=>{const o=O('sine',f,t,t+1.7),g=G(0,cb);o.connect(g);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0005,t+1.6)};
 const riser=(t,du,v)=>{const s=N(t,du+.1),f=BQ('bandpass',300,2.5),g=G(0,master,rv);s.connect(f);f.connect(g);f.frequency.setValueAtTime(300,t);f.frequency.exponentialRampToValueAtTime(8000,t+du);
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+du);g.gain.linearRampToValueAtTime(0,t+du+.08)};
 const impact=(t,v)=>{const o=O('sine',80,t,t+2.2),g=G(0,master);o.connect(g);o.frequency.exponentialRampToValueAtTime(29,t+1.4);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+2);
   const s=N(t,3),f=BQ('highpass',2500,.5),h=G(0,rv,master);s.connect(f);f.connect(h);h.gain.setValueAtTime(v*.35,t);h.gain.exponentialRampToValueAtTime(.001,t+2.8)};
 // ---- chop maps ----
 const I=[...Array(16).keys()],MB=[0,1,2,3,4,5,6,7,0,1,10,11,12,13,14,15],MC=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,12,13],
  MD=[0,1,2,3,4,5,6,7,12,13,12,13,12,12,12,12],ME=[0,1,4,5,4,5,6,7,0,1,10,11,12,13,4,15],MS=[0,1,2,3,4,5,6,7,12,12,12,12,12,12,13,13],MH=[0,1,2,3,0,1,2,3,4,5,6,7,4,5,12,13];
 // ---- arrangement ----
 function bar(b,t){sd=b*977+13;
  const s=sec(b),P=b>=128?[[1,VJ],[1,VJ],[4/5,VJ],[1,VJ]]:(s==0||s==3||s>4)?PB:(b>=104&&b<112)?PC:PA,ci=(b>>1)&3,rr=P[ci][0],V=P[ci][1],root=F*rr,fb2=!(b&1),drop=s==2||s==4;
  // pads (every two bars)
  if(fb2&&b<134)V.forEach(r=>{let f=root*4*r;while(f>560)f/=2;pad(t,f,BAR*2,[.03,.018,.017,.03,.019,.022,.028][s])});
  // break: level and filters
  let hp=20,lp=18000,bv=0;
  if(s==0&&b>=12){hp=3200;lp=14000;bv=.45}
  if(s==1){bv=.6;lp=b<24?520:520*M.pow(30,(b-23)/8)}
  if(drop)bv=1;
  if(s==3&&b>=76){bv=.55;hp=3200*M.pow(.06,(b-75)/4)}
  if(s==5){bv=b<126?.95:.6;lp=16000*M.pow(.05,(b-111)/16)}
  blp.frequency.exponentialRampToValueAtTime(lp,t+BAR);bhp.frequency.exponentialRampToValueAtTime(hp,t+BAR);bbus.gain.linearRampToValueAtTime(bv*.8,t+.05);
  const big=b%16==15||b==79,mp=b==111||b==63?MS:big?MD:b>=60&&b<63&&b&1?MH:b%8==7?MC:b%8==5?MB:b%8==3&&s==4?ME:I;
  if(bv)brk(t,mp,big&&s>1?1.04:1,1,s>3&&b<120?B2:B1);
  // layered kick/snare that follow the chops
  if(drop||(s==1&&b>=28)||(s==5&&b<124))mp.forEach((m,i)=>{const tt=t+i*Q;if(m==0||m==10)kick(tt,m?.7:.85);if(m==4||m==12)snr(tt,i==4||i==12?.32:.2)});
  // drop 2: ride on the offbeat quarters, shaker 16ths
  if(s==4)for(let i=0;i<16;i++){if(i%4==2)hat(t+i*Q,.11,.32);else hat(t+i*Q,.03+.02*(i&1),.04)}
  // sub (2-bar patterns)
  const subOn=(s==1&&b>=24)||drop||s==5&&b<124,st=fb2?0:16;
  if(subOn)[[0,11,1],[12,3,1],[16,6,1],[23,5,1],[29,3,2]].forEach(([p,l,k])=>{if(p>=st&&p<st+16)sub(t+(p-st)*Q,root*k,l*Q,.45)});
  if(s==3&&b>=66&&fb2)sub(t,root,BAR*2-.1,.32);
  if(s==4&&b>=88&&fb2)reese(t,root*2,BAR*2-.05,.12);
  if(s==2&&b>=48)for(let i=0;i<16;i++)hat(t+i*Q,i%4==2?.07:.022,i%4==2?.2:.035);
  // keys
  const stab=(steps,v)=>steps.forEach(p=>{if(p>=st&&p<st+16)V.slice(1,4).forEach(r=>{let f=root*8*r;while(f>720)f/=2;key(t+(p-st)*Q,f,v,.8)})});
  if(drop)stab([0,6,10,16,22,26,29],.032);
  if(s==1&&b>=24)stab([0,22],.03);
  if(s==5&&b<124)stab([0,16],.028);
  if(s==3)for(let i=0;i<8;i++){let f=root*8*V[(i*3+b)%V.length]*(i&4?2:1);while(f>900)f/=2;key(t+i*2*Q,f,.034,1.2)}
  if(b==128)V.forEach((r,i)=>key(t+i*Q*.5,root*8*r,.03,2));
  // drop 1 hook: a sung line of chord tones, a creature voice gliding into each note
  if(b>=40&&b<48||b>=56&&b<64||b>=120&&b<124)[[0,3,6],[6,2,2],[8,4,4],[12,3,3],[16,1,6],[22,2,2],[24,3,5],[29,4,3]].forEach(([p,k,l])=>{if(p>=st&&p<st+16){let f=root*8*V[k%V.length];while(f>1000)f/=2;while(f<480)f*=2;call(t+(p-st)*Q,f*.97,f,l*Q*1.15,.032,.25,1)}});
  // drop 2: hand drums tuned to the chord
  if(s==4)[3,6,11,14,15].forEach((p,k)=>tom(t+p*Q,root*4*V[(k+b)%4],k>3?.05:.09));
  if(b==0||b==129)[1,3/2,5/2,3].forEach((r,k)=>tw(t+(b?8:4)*Q+k*Q*.5,F*16*r/2,.022));
  if(b==2||b==4)[[0,3/2],[3,5/4],[6,1],[10,9/8],[12,7/8]].forEach(([p,r],k)=>tw(t+p*Q*(b>2?1.5:1),F*16*r*(b>2?.5:1),.022-k*.002));
  if(b==130||b==132)[[0,1046.5],[3,880],[6,698.46],[10,783.99],[12,659.26]].forEach(([p,f],k)=>tw(t+p*Q*(b>130?1.5:1),f*(b>130?.5:1),.03-k*.003));
  // drop 2 last phrase: liquid piano rolls on top
  if(b>=104&&b<112)for(let i=0;i<16;i++){let f=root*16*V[(i+(b&1)*3)%V.length];while(f>1500)f/=2;key(t+i*Q,f,.012+.006*(i%4==0),.5)}
  // the choir: the night waking up, and the last sky
  if(fb2&&(b>=72&&b<80||b>=128&&b<134))V.slice(0,4).forEach(r=>{let f=root*4*r;while(f>420)f/=2;choir(t,f,BAR*2,b<80?.2:.14)});
  // chopped 'aah' stabs, liquid-style vocal chops sung by the choir voice
  if(b>=96&&b<104)[3,10,14].forEach((p,k)=>{let f=root*4*V[(k+b)%3+1];while(f>520)f/=2;choir(t+p*Q,f,Q*(k>1?3:1.6),.16)});
  // the herd calls as it turns away from the sun
  if(b>=28&&b<32||b>=76&&b<80){const n=[4,8,8,16][b%4],p=b%4;for(let k=0;k<n;k++)snr(t+k*BAR/n,(.05+.12*(p*4+k*4/n)/16)*(b<32?.8:1))}
  if(b==30){const g=G(0,cb),o=O('triangle',F*6,t,t+BAR*2.2),tr=O('sine',5.6,t,t+BAR*2.2);tr.connect(G(.5,g.gain));o.connect(g);o.frequency.linearRampToValueAtTime(F*5.6,t+BAR*2.2);env(g.gain,t,BAR*.6,.05,BAR,BAR*.5)}
  if(b==55)for(let k=0;k<5;k++)call(t+(7+k*1.3+R())*Q,F*28*(1+R()*.3),F*36,.05,.03,R()-.5,0);
  if(b==52)for(let k=0;k<3;k++)call(t+(6+k*.7)*Q,F*32,F*24,.07,.05,-.3,0);
  if(b==113||b==117||b==121)moan(t+4*Q,F*3,F*3*7/8,BAR*1.4,.06);
  if(b==56||b==58)moan(t,F*3,F*3*8/9,BAR*1.6,.09);
  // sub slide into each drop
  if(b==32||b==80){const o=O('sine',F*2,t,t+.8),g=G(0,sb);o.connect(g);o.frequency.exponentialRampToValueAtTime(F,t+.5);env(g.gain,t,.01,.5,.6,.15)}
  // creature calls
  const cf=F*8;
  if(s==0&&[3,6,10,13].includes(b))chirps(t+4*Q,cf,.05);
  if((drop||s==1)&&(b%8==2||b%8==6))chirps(t+(R()*8|0)*Q,cf*(R()<.5?1:3/2),.035);
  if(s==3&&b>=68||s==4&&b%2==0&&b>=88){const i=b%16,W=b>=96?ML2:MEL,f0=F*2*W[(i+15)%16],f1=F*2*W[i];call(t,f0,f1,BAR*(s==3?.95:1.6),s==3?.05:.04,M.sin(b)*.4,1)}
  if(s==4&&[96,100,104].includes(b)||s==5&&b==116)moan(t,F*4,F*4*7/8,BAR*2.9,.16);
  if(s==5&&b%4==1||b==130)chirps(t+8*Q,cf,.035);
  // star twinkles: space and the final sky
  if(s==0||s==6||b>=72&&b<80)for(let i=0;i<8;i++)if(R()<(s==3?.25:.4))tw(t+i*2*Q,F*16*[8,9,10,12,14][R()*5|0]/8,.016);
  // wind / atmosphere
  const wv=[0,.05,.022,.04,.02,.03,.03][s]*(s==1&&b<20?(b-15)/4:1);wg.gain.linearRampToValueAtTime(wv,t+BAR);wf.frequency.linearRampToValueAtTime(400+R()*900,t+BAR);
  // risers and impacts
  // space: a drone that swells as the star grows, and the solar wind
  if(b<20&&b%4==0){const g=G(0,master,rv);env(g.gain,t,BAR*2,.02+.04*sst(0,16,b),BAR*2,BAR*1.5);for(const k of[1,1.5,2.0018])O('sine',F*2*k,t,t+BAR*5.6).connect(g)}
  if(b>=8&&b<20){const s2=N(t,BAR+.1),f=BQ('bandpass',300+(b-8)*260,3,G(.006+(b-8)*.0025,master,rv));s2.connect(f)}
  if(b==17)riser(t,BAR*3,.12);
  if(b==20)impact(t,.35);
  if(b==28||b==76)riser(t,BAR*4,.16);
  if(b==32||b==80)impact(t,.6);
  if(b==72)impact(t,.25);
  // thunder from the storms along the terminator, a second behind the flash
  LTN.forEach(f=>{const tb=f+1.3/BAR;if((tb|0)==b){const t0=t+(tb-b)*BAR,s2=N(t0,4.5),lp=BQ('lowpass',160,.8),g=G(0,master,rv);s2.connect(lp);lp.connect(g);
   g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(.5,t0+.08);g.gain.exponentialRampToValueAtTime(.001,t0+4.2)}});

  if(b==134)out.gain.linearRampToValueAtTime(0,t+BAR*2+4)}
 function sched(b){bag=[];
  if(b>3&&BAGS[b-4]){BAGS[b-4].forEach(n=>n.disconnect());BAGS[b-4]=0}
  BAGS[b]=bag;bar(b,base+b*BAR)}
 bag=[];sched.out=comp;return sched}
function live(A,from=0){const base=A.currentTime+.15-from,sched=setup(A,base);let b=M.max(0,M.ceil(from/BAR-.001));
 const tick=()=>{while(b<BARS&&base+b*BAR<A.currentTime+1.2)sched(b++)};tick();const iv=setInterval(tick,100);
 return{base,stop(){clearInterval(iv);sched.out.disconnect()}}}
function render(){const SR=44100,A=new OfflineAudioContext(2,SR*LEN|0,SR),sched=setup(A,0);sched(0);
 for(let b=1;b<BARS;b++)A.suspend(((b*BAR-.5)*SR/128|0)*128/SR).then(()=>{sched(b);A.resume()});
 return A.startRendering()}
return{live,render,BPM,BAR,BARS,LEN,LTN}})();
