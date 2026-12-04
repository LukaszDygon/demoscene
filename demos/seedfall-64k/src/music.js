// SEEDFALL soundtrack: pastoral psychedelic folk that grows into an acid-folk band, as if taped around 1970.
// Eighth note = 0.3 s throughout. 6/8 for air, soil, bloom, sky and ending; the forest climbs in 7/8 (2+2+3).
// D is home: Mixolydian in the air, Dorian underground, Dorian rising by whole tones (D, E, F#) through the
// forest, Lydian for the bloom, Mixolydian again for the way down. One scheduler serves live play and SONG.render().
var SONG=(()=>{
const E=.3,SEC=[16,6,16,6,28,7,24,6,12,6,12,6],T=[0],S=[0],BT=[];
for(let i=0;i<12;i+=2){for(let j=0;j<SEC[i];j++){BT.push([i/2,j]);T.push(T[T.length-1]+SEC[i+1]*E)}S.push(T[T.length-1])}
const BARS=T.length-1,LEN=T[BARS]+7,
MIX=[0,2,4,5,7,9,10],DOR=[0,2,3,5,7,9,10],LYD=[0,2,4,6,7,9,11],
// chords as fingered on a guitar with the low string dropped to D: [bass, three upper strings, alternate bass]
CH={D:[38,57,62,66,45],C:[38,55,60,64,43],Gd:[38,55,59,62,43],Ds:[38,57,62,67,45],Am:[45,57,60,64,40],G:[43,55,59,62,38],
Dm:[38,57,60,65,45],D9:[38,53,57,64,45],Cc:[48,55,60,64,43],Em:[40,59,62,67,47],Ae:[40,57,61,64,45],
Fm:[42,61,64,69,49],Bf:[42,59,63,66,47],Ee:[40,59,64,68,47],As:[45,57,62,67,40],Ed:[38,59,64,68,45],
F7:[42,57,61,64,49],Bm:[47,57,62,66,42],A:[45,57,61,64,40]},
PR=['D D C Gd D Ds C Gd D D C G Am Gd D D','D9 D9 D9 D9 D9 Gd D9 Cc Dm Gd Dm Cc Dm Gd As As',
'Dm Dm Gd Gd Dm Cc Gd Dm Dm Gd Em Em Ae Ae Em D Ae Em Fm Fm Bf Bf Fm Ee Bf Fm As As',
'D D D D D Ed D Ed D Ed F7 Ee D Ed Bm A D Ed D Ee D Ed D D','D C Gd D D C Gd D D C Gd D','D D C Gd D Ds C Gd D D D D'].map(s=>s.split(' ')),
// the seed's tune, in scale degrees and eighths (so it changes mode with the chapter)
TH=[[4,3,7,1,6,2],[4,3,5,1,2,2],[3,2,4,1,6,2,4,1],[1,3,0,3],[4,3,7,1,8,2],[9,3,7,1,6,2],[5,2,6,1,4,2,2,1],[1,2,0,4]],
// the climbing tune of the forest, in 7
FM=[[0,2,2,2,4,1,3,1,2,1],[4,2,6,2,7,3],[7,2,6,2,4,1,5,2],[3,2,2,2,0,3],
// its answer, for when the key has lifted
[7,2,9,2,8,1,7,2],[6,2,4,2,7,3],[9,2,8,1,7,1,6,1,4,2],[5,2,6,2,7,3]],
// what the organist plays against the tune at the bloom, and the wordless line the tape choir sings
OL=[[-1,3,2,1,4,2],[5,3,4,1,2,2],[-1,2,7,1,6,1,4,2],[2,6],[-1,3,4,1,6,2],[7,2,9,1,8,3],[6,1,5,1,4,1,2,3],[4,6]],
CL=[[9,6],[8,6],[7,3,9,3],[11,6]];
function setup(A,base){
 const SR=A.sampleRate;
 let bag=[],sd=7;const BAGS=[],keep=n=>(bag.push(n),n),
 rnd=()=>(sd=sd*16807%2147483647)/2147483647,
 hz=m=>440*2**((m-69)/12),
 G=(v,...to)=>{const g=keep(A.createGain());g.gain.value=v;to.forEach(n=>g.connect(n));return g},
 O=(ty,f,t,end,...to)=>{const o=keep(A.createOscillator());ty.length?o.type=ty:o.setPeriodicWave(ty);o.frequency.value=f;o.start(t);o.stop(end);to.forEach(n=>o.connect(n));return o},
 F=(ty,f,q,...to)=>{const b=keep(A.createBiquadFilter());b.type=ty;b.frequency.value=f;b.Q.value=q;to.forEach(n=>b.connect(n));return b},
 P=(p,...to)=>{const n=keep(A.createStereoPanner());n.pan.value=p;to.forEach(x=>n.connect(x));return n},
 WS=(k,...to)=>{const w=A.createWaveShaper(),c=new Float32Array(1024);for(let i=0;i<1024;i++)c[i]=Math.tanh((i/512-1)*k)/Math.tanh(k);w.curve=c;to.forEach(n=>w.connect(n));return w};
 // ---- master: tape-ish saturation into a gentle compressor; one plate reverb for everybody
 const comp=A.createDynamicsCompressor();comp.threshold.value=-20;comp.ratio.value=3.5;comp.attack.value=.03;comp.release.value=.35;comp.connect(A.destination);
 // the whole mix passes a slowly wandering delay, as a tape transport would have it
 const tape=A.createDelay(.05),master=G(.4,tape),cv=A.createConvolver(),ir=A.createBuffer(2,SR*2.8|0,SR);
 for(let c=0;c<2;c++){const d=ir.getChannelData(c);let l=0;for(let i=SR*.018|0;i<d.length;i++){l+=(rnd()*2-1-l)*.45;d[i]=l*Math.exp(-i/SR*2.5)*(1-Math.exp(-i/SR*60))}}
 tape.delayTime.value=.012;tape.connect(WS(1.3,comp));
 cv.buffer=ir;cv.connect(G(.8,master));bag=[];
 // a bus: dry to the master, a send to the plate; any filters given sit in front of it, last one first in line
 const bus=(dry,wet,...pre)=>{let g=G(dry,master);g.connect(G(wet,cv));pre.map(n=>{n.connect(g);g=n});return g};
 const nb=A.createBuffer(1,SR*2,SR),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=rnd()*2-1;
 // guitars share a little wooden body
 const gB=bus(.9,.22,F('peaking',110,1.2),F('peaking',230,1.5),F('highshelf',3500,.7));
 const ech=A.createDelay(1),efb=A.createGain(),elp=A.createBiquadFilter();ech.delayTime.value=E*1.5;efb.gain.value=.36;elp.frequency.value=2200;
 ech.connect(elp);elp.connect(efb);efb.connect(ech);
 const fB=bus(.75,.5),dB=bus(.9,.2),bB=bus(1,.06,F('lowpass',900,.7)),
 // the tape keyboard: band-limited, a little crushed, and never quite in tune
 mB=bus(.7,.45,WS(1.6),F('lowpass',4200,.6),F('highpass',170,.6)),
 wow=A.createGain(),lf=(f,d,to)=>{const o=A.createOscillator(),g=A.createGain();o.frequency.value=f;g.gain.value=d;o.connect(g);g.connect(to);o.start(0);return o};
 elp.connect(G(.3,fB));lf(.4,4e-4,ech.delayTime);
 lf(.47,7,wow);lf(6.1,2.2,wow);lf(.31,22e-5,tape.delayTime);lf(5.3,2e-5,tape.delayTime);
 // tonewheel organ through a rotary speaker: horn and drum turn at their own speeds, each a tremolo plus a doppler wobble
 const oOut=bus(.8,.3),oIn=WS(1.5),hi=F('highpass',800,.7),lo=F('lowpass',800,.7),rotH=A.createGain(),rotL=A.createGain(),
 lH=lf(.8,1,rotH),lL=lf(.7,1,rotL);
 oIn.connect(hi);oIn.connect(lo);
 [-1,1].map(s=>{const d=A.createDelay(.05),a=A.createGain(),p=A.createStereoPanner(),m1=A.createGain(),m2=A.createGain();
  d.delayTime.value=.004;a.gain.value=.6;p.pan.value=s*.75;m1.gain.value=s*5e-4;m2.gain.value=s*.33;
  rotH.connect(m1);m1.connect(d.delayTime);rotH.connect(m2);m2.connect(a.gain);hi.connect(d);d.connect(a);a.connect(p);p.connect(oOut)});
 {const a=A.createGain(),m=A.createGain();a.gain.value=.75;m.gain.value=.2;rotL.connect(m);m.connect(a.gain);lo.connect(a);a.connect(oOut)}
 const spin=(t,f)=>{lH.frequency.setTargetAtTime(f,base+t,.45);lL.frequency.setTargetAtTime(f*.86,base+t,1.6)};
 spin(S[3]+14.4,6.8);spin(S[3]+36,.8);
 const im=new Float32Array(17),DB=[0,.9,.9,.75,.6,0,.4,0,.35,0,.12,0,.1,0,0,0,.06];DB.map((v,i)=>im[i]=v);
 const ow=A.createPeriodicWave(new Float32Array(17),im),
 // ---- voices
 nz=(t,d,dst)=>{const s=keep(A.createBufferSource());s.buffer=nb;s.loop=true;s.connect(dst);s.start(t,rnd()*1.5);s.stop(t+d);return s},
 env=(g,t,v,a,d,r)=>{g=g.gain;g.setValueAtTime(0,t);g.linearRampToValueAtTime(v,t+a);g.setTargetAtTime(0,t+d,r)},
 // plucked string: a Karplus-Strong loop with a tuned allpass, pick-position comb and frequency-dependent loss
 ks={},str=(m,ty,br)=>{const k=m+ty*200+br*900;if(ks[k])return ks[k];
  const f=hz(m),len=SR*[2.6,3.8,2,5][ty]|0,b=A.createBuffer(1,len,SR),d=b.getChannelData(0),s=[.5,.28,.5,.1][ty],
   N=SR/f-s,Ni=N|0,fr=N-Ni,ap=(1-fr)/(1+fr),dl=new Float32Array(Ni),rho=.001**(1/([4.2,9,3,14][ty]*(1-(m-38)/110)*f)),pk=Ni*[.21,.13,.3,.5][ty]|0;
  let l=0,x1=0,y1=0,p=0,q=[.3,.75,.2,.5][ty]+br*.25;
  for(let i=0;i<Ni;i++){l+=(rnd()*2-1-l)*q;dl[i]=l}
  for(let i=Ni-1;i>=pk;i--)dl[i]-=dl[i-pk]*.7;
  for(let i=0,j=0;i<len;i++){const x=dl[j],a=(1-s)*x+s*p,y=ap*(a-y1)+x1;p=x;x1=a;y1=y;d[i]=(ty>2?Math.tanh(x*5)*.3:x)*Math.min(1,(len-i)/2e3);dl[j]=y*rho;if(++j>=Ni)j=0}
  return ks[k]=b},
 // the same string with the tape turned over: it swells into its own attack
 rv={},rev=(t,m,v,pan)=>{let b=rv[m];if(!b){const a=str(m,1,1).getChannelData(0),n=SR*1.5|0;b=rv[m]=A.createBuffer(1,n,SR);const d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=a[n-1-i]*Math.min(1,i/3e3)}
  const s=keep(A.createBufferSource());s.buffer=b;s.connect(G(v,P(pan,gB)));s.start(t-1.5)},
 pl=(t,m,v,ty,pan,dst=gB)=>{const one=(t,m,v,r)=>{const s=keep(A.createBufferSource());s.buffer=str(m,ty,v>.55?1:0);s.playbackRate.value=r;s.connect(G(v*[1.5,.8,2.4,1][ty],P(pan,dst)));s.start(t)};
  one(t,m,v,1);if(ty==1)m<56?one(t+.012,m+12,v*.55,1):one(t+.009,m,v*.7,1.003)},
 flute=(t,m,d,v)=>{
  // now and then a grace note from the step above
  if(d>.5&&rnd()<.3){flute(t-.07,m+2,.06,v*.6);t+=.01}
  const f=hz(m),g=G(0,P(.15,fB),ech),o=O('sine',f,t,t+d+.4,g),o2=O('triangle',f*2,t,t+d+.4,G(.1,g)),
   bn=G(0,F('bandpass',f*2.05,1.4,g)),l=O('sine',4.9+rnd()*.5,t,t+d+.4),lg=G(0,o.detune,o2.detune);
  nz(t,d+.3,bn);env(bn,t,.5,.02,.05,.1);bn.gain.setTargetAtTime(.1,t+.06,.1);bn.gain.setTargetAtTime(0,t+d,.06);
  env(g,t,v,.06+rnd()*.03,d,.07);o.detune.setValueAtTime(-35,t);o.detune.linearRampToValueAtTime(0,t+.09);
  l.connect(lg);lg.gain.setValueAtTime(0,t+.18);lg.gain.linearRampToValueAtTime(13,t+.55)},
 // tape keyboard voices: 0 flutes, 1 strings, 2 choir; a key cannot sound longer than its tape
 mel=(t,m,d,v,kd,pan=0,sag)=>{d=Math.min(d,7.6);const f=hz(m),g=G(0,P(pan,mB)),dt=rnd()*10-5,
   os=(ty,ff,c,to)=>{const o=O(ty,ff,t,t+d+.5,to);o.detune.value=dt+c;wow.connect(o.detune);sag&&o.detune.setTargetAtTime(-500,t+d-1.2,.7)};
  if(!kd){const lp=F('lowpass',1900,.5,g);os('triangle',f,0,lp);os('sine',f*2,3,G(.25,lp));nz(t,d+.3,G(.012,F('bandpass',f*3,2,g)))}
  else if(kd<2){const lp=F('lowpass',2500,.8,g);os('sawtooth',f,-7,G(.3,lp));os('sawtooth',f,8,G(.3,lp))}
  else{const k=m>64?1.2:1,i=G(.5);[650,1080,2700].map((q,j)=>i.connect(F('bandpass',q*k,7,G([1.1,.7,.25][j],g))));os('sawtooth',f,-6,i);os('sawtooth',f,7,i);nz(t,d+.3,G(.02,i))}
  env(g,t,v,kd>1?.11:.035,d,.1)},
 organ=(t,m,d,v)=>{const g=G(0,oIn);O(ow,hz(m)/2,t,t+d+.2,g);env(g,t,v,.008,d,.04);const c=G(0,F('highpass',2500,.7,oIn));nz(t,.03,c);env(c,t,v*.3,.001,.004,.005)},
 sit=(t,m,d,v)=>{const s=keep(A.createBufferSource()),r=s.playbackRate;s.buffer=str(m,3,1);r.setValueAtTime(rnd()<.5?.944:1,t);r.setTargetAtTime(1,t+.03,.05);
  d>.8&&(r.setTargetAtTime(1.059,t+d*.5,.06),r.setTargetAtTime(1,t+d*.8,.05));s.connect(G(v,P(-.25,fB),ech));s.start(t);s.stop(t+d+.6)},
 // reed organ: two beating reeds and slow bellows
 reed=(t,m,d,v)=>{const w=G(0,P(.3,mB)),g=w.gain,lp=F('lowpass',1400,.7,w);[-5,6].map(c=>{const o=O('square',hz(m),t,t+d+.6,G(.3,lp));o.detune.value=c;wow.connect(o.detune)});
  g.setValueAtTime(0,t);g.linearRampToValueAtTime(v,t+d*.4);g.linearRampToValueAtTime(v*.6,t+d*.8);g.setTargetAtTime(0,t+d,.2)},
 bell=(t,m,d,v)=>{const f=hz(m+12),g=G(0,P(-.3,fB));O('sine',f,t,t+1.6,g);O('sine',f*2.76,t,t+1.6,G(.25,g));g.gain.setValueAtTime(v*.35,t);g.gain.exponentialRampToValueAtTime(.001,t+1.5)},
 drip=(t,v)=>{const g=G(0,P(rnd()-.5,fB)),o=O('sine',900,t,t+.2,g),f=1500+rnd()*1500;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.45,t+.05);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.12)},
 hd=(t,f,v,dc=.16,pan=0,k=1.6)=>{const g=G(0,P(pan,dB)),o=O('sine',f,t,t+dc*5,g);o.frequency.setValueAtTime(f*k,t);o.frequency.exponentialRampToValueAtTime(f,t+.04);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+dc*4);const s=G(0,F('bandpass',f*5.5,1.2,P(pan,dB)));nz(t,.06,s);env(s,t,v*.5,.001,.006,.012)},
 // any noise-made percussion: brush, tambourine, snare wires, ride, a mallet roll
 ns=(t,ty,f,q,v,at,dc,pan=0)=>{const g=G(0,F(ty,f,q,P(pan,dB)));nz(t,at+dc*6,g);env(g,t,v,at,at,dc)},
 // ---- the arrangement, one bar at a time
 bar=(b,t)=>{
  const [sc,j]=BT[b],n=sc==2?7:6,ch=CH[PR[sc][j]],e=(k,h=.012)=>t+k*E+(rnd()-.5)*h+(n<7&&k%3==1?.011:0),
  mode=[MIX,DOR,DOR,LYD,MIX,MIX][sc],root=sc==2&&j>9&&j<26?j>17?66:64:62,
  dg=(d,o=0)=>root+o+mode[(d%7+7)%7]+12*Math.floor(d/7),
  tune=(tb,fn,o,v,st=1)=>{if(tb)for(let i=0,k=0;i<tb.length;i+=2){fn(e(k*st,.02),dg(tb[i],o),tb[i+1]*E*st*.92,v*(.85+rnd()*.3));k+=tb[i+1]}},
  // fingerpicking: thumb on the bass strings, fingers answer; the accents make the metre
  pick=(ty,v,pan,var_)=>{const pt=n>6?var_?[0,2,3,2,4,1,3]:[0,1,2,1,4,3,2]:var_?[0,2,1,4,3,1]:[0,1,2,4,3,2];
   pt.map((c,k)=>{const ac=n>6?(k==0||k==2||k==4):k%3==0;pl(e(k,.016)+(ac?0:.006),ch[c],v*(ac?1:.62)*(.85+rnd()*.3),ty,pan+(c%4?.12:-.1))})},
  pad=(kd,v,o=0,d=n*E)=>ch.slice(1,4).map((m,i)=>mel(e(0,.03),m+o,d,v,kd,i*.5-.5)),
  bass=(v,pt)=>pt.map((c,k)=>c<0||pl(e(k),ch[c],v*(k?.75:1),2,0,bB)),
  // hand drums; every other bar the player turns the pattern round
  hands=(v)=>(n>6?j%2?[1,.4,0,.7,1,0,.7]:[1,0,.7,0,1,.5,.6]:j%2?[1,.4,0,.9,0,.7]:[1,0,.5,.9,.45,.6]).map((a,k)=>a&&hd(e(k,.02),k==0||(n>6?k==4:k==3)?150:k%2?330:262,a*v*(.8+rnd()*.4),.11,k%2?.35:-.3)),
  tamb=v=>{for(let k=0;k<n;k++)ns(e(k,.02),'highpass',6500,.8,v*(k%3?.5:1)*(n>6&&k==2?1.6:1),.004,.035,.4)},
  swell=(v,d,rev)=>{const w=G(0,F('highpass',3200,.5,dB)),g=w.gain;nz(t,d+3,w);g.setValueAtTime(rev?.002:0,t);rev?g.exponentialRampToValueAtTime(v,t+d):g.linearRampToValueAtTime(v,t+d);g.setTargetAtTime(0,t+d,rev?.03:.9)},
  // tanpura: four strings told over and over (fifth, octave, octave, low tonic)
  drone=v=>[7,12,12,0].map((o,k)=>pl(e(k*n/4,.03),root-24+o,v,3,k/3-.5,fB)),
  roll=v=>[n-1,n-.5].map(k=>hd(e(k),330,v,.09,.3)),
  // hammered dulcimer: the tune's notes, each struck twice
  dul=(t,m,d,v)=>{pl(t,m+12,v,1,.5);pl(t+E/2,m+12,v*.7,1,.55)},
  strum=v=>ch.map((m,i)=>i<4&&pl(t+i*.022+rnd()*.006,m,v*(.8+.2*rnd()),1,.1*i-.35)),
  // autoharp: the chord swept across three octaves
  harp=v=>{for(let i=0;i<12;i++)pl(t+i*.035+rnd()*.008,ch[1+i%3]+12*(i/3|0)-12,v*(.6+i*.04),1,i*.07-.4)},
  shake=v=>{for(let k=0;k<n;k+=.5)ns(e(k,.03),'bandpass',5200,2,v*(k%1?.5:1),.012,.02,-.45)},
  // the low drum of a pair, bending up under the heel of the hand
  bayan=(k,v)=>hd(e(k),64,v,.16,-.1,.55),
  // two quick notes high on the flute, as a bird would
  call=(k,v)=>[0,.4].map(i=>flute(e(k+i),dg(9+i*5,12),.1,v)),
  ghost=()=>[1.5,4.5].map(k=>rnd()<.6&&ns(e(k,.03),'highpass',1900,.7,.06,.002,.03));
  if(sc==0){
   // AIR: nylon guitar alone, then the flute, a second guitar, a soft tape pad
   pick(0,j<4?.5:.6,-.15,j%2);
   j>3&&j<12&&tune(TH[j-4],flute,12,.2);
   j>7&&j<15&&(pick(1,.28,.4,1-j%2),pad(0,.07));
   j==8&&harp(.2);j>3&&j%4==0&&reed(t,50,n*E*4,.05);
   // the second guitar finds a line of its own on the way down
   j>11&&tune([[11,2,9,1,7,3],[9,3,7,3],[4,2,5,1,7,3],[4,6]][j-12],(t,m,d,v)=>pl(t,m,v,1,.45),0,.3);
   j>11&&tune([[7,3,6,3],[4,3,2,3],[1,2,0,4]][j-12],flute,12,.17);
   j==3&&(pl(e(4),ch[2]+24,.3,0,.2),rev(t+n*E,69,.16,.3));(j==1||j==2)&&call(3+j,.07);j==14&&call(4,.05);j==11&&rev(t+n*E,74,.14,-.3);
   j>7&&j%2&&tune(TH[j-8].slice(0,2),bell,12,.3);
  }else if(sc==1){
   // SOIL: a drone, a heartbeat, single low notes; then the root, then the shoot
   j%4||[38,45,50].map((m,i)=>mel(t,m,7.4,.045+.012*j/4,1,i-1));
   hd(e(0),55,.26+j*.015,.2,0,2);hd(e(1.1),50,.16+j*.01,.2,0,2);
   if(j<8){pl(e(0),ch[0],.5,0,-.2);pl(e(3,.05),ch[1+j%3]+12,.3,0,.3);j%2&&pl(e(4.5,.05),ch[3]+12,.2,0,.1)}
   else pick(0,.4+j*.012,-.2,j%2);
   j>3&&j<8&&tune([[4,6],[7,2,6,4],[4,6],[5,2,2,4]][j-4],(t,m,d,v)=>mel(t,m,d,v,0),0,.2);
   j>7&&bass(.5,[0]);
   // a cello under the root as it grows, and water somewhere
   j>7&&j<12&&tune([[0,6],[-1,6],[2,6],[4,3,3,3]][j-8],(t,m,d,v)=>mel(t,m,d,v,1,-.3),-12,.16);
   rnd()<.6&&drip(t+rnd()*1.5,.05);j>5&&drone(.07);j%4||reed(t,38+(j>7?7:0),n*E*4,.05+.004*j);
   j>11&&(pad(2,.06+.03*(j-11),0),hands(.25+.08*(j-12)),tune(TH[j-12],flute,12,.13+.02*(j-12)));
   j==14&&swell(.16,3.4);
   // far off, the first two notes of the tune, as if remembered
   j==2&&tune(TH[0].slice(0,4),flute,12,.05);
   j>8&&j%2&&rev(t+n*E,ch[1+j%3]+12,.14,j%4-1.5);
   j>12&&(hd(e(3),55,.3+j*.015,.2,0,2),hd(e(4.1),50,.2,.2,0,2));
   j==15&&(tune([0,1,1,1,2,1,4,1,5,1,7,1],flute,12,.24),[57,64,69].map((m,i)=>mel(t,m,n*E,.08,2,i-1)));
  }else if(sc==2){
   // FOREST: the 12-string riff in seven, and the band arriving one by one as the shoot climbs
   const lift=j<26?1:1.15;
   pick(1,.6*lift,-.3,0);j>3&&pick(0,.45,.45,1);
   hands(.6*lift);j>3&&tamb(.06*lift);
   j<2&&reed(t,38,n*E,.06);
   j>1&&bass(.7,j%4>2?[0,-1,4,-1,0,4,3]:j%2?[0,-1,-1,-1,4,-1,0]:[0,-1,-1,-1,4,-1,-1]);
   drone(.1);j%4>2&&roll(.3);j>5&&(bayan(1,.4),j%2&&bayan(5.5,.3));
   (j==9||j==17)&&(swell(.14,2,1),[5,5.5,6,6.5].map((k,i)=>hd(e(k),[262,220,180,150][i],.4+.07*i,.13,i*.3-.45)));
   const ph=j>3&&j<10?j-4:j>11&&j<18?j-12:j>19&&j<26?j-20:-1;
   ph>=0&&tune(FM[ph%4+(j>11&&ph>3?4:0)],flute,12,.21);
   // the dulcimer answers in the gaps and doubles the last phrase
   (j==10||j==11||j==18||j==19)&&tune(FM[j%2+4],dul,0,.32);j>21&&ph>=0&&tune(FM[ph%4],dul,0,.24);j==25&&[0,.5,1,1.5,2,2.5,3,3.5].map(k=>flute(e(k+3),dg(k%1?8:7,12),E*.45,.1));
   j%4||bell(e(0),root+19,0,.35);j>7&&ghost();j>3&&shake(.03*lift);
   (j==10||j==18)&&harp(.3);
   // woodblock on the three pulses of the bar
   j>11&&[0,2,4].map(k=>hd(e(k),900,.1,.02,.5,1.1));
   // a buzzing, bending lead takes the last key
   j>17&&j<26&&tune([[0,3,2,2,4,2],[7,4,6,1,4,2],[5,2,4,2,2,3],[4,7],[7,2,9,3,8,2],[7,3,6,2,4,2],[2,2,4,2,5,3],[7,7]][j-18],sit,0,.3);
   j>19&&ph>=0&&tune(FM[ph%4].map((x,i)=>i%2?x:x+2),(t,m,d,v)=>mel(t,m,d,v,0,.5),12,.1);
   if(j>7){ns(e(0),'bandpass',2600,.6,.1,.12,.1,-.2);ns(e(2),'bandpass',3200,.6,.07,.09,.08,.2);ns(e(4),'bandpass',2600,.6,.1,.13,.12,-.2);ns(e(5.5),'highpass',5000,.7,.05,.004,.03,.1)}
   j>9&&pad(1,.075+j*.0015,12,n*E*1.02);
   j>17&&ch.slice(1,4).map(m=>organ(e(0),m,n*E,.05+.006*(j-18)));
   if(j>25){swell(.16,j>26?1.9:2.1);for(let k=0;k<(j>26?14:7);k++)hd(t+k*E*(j>26?.5:1),k%3?262:150,.22+.025*k,.1,k%2?.3:-.3);pad(2,.1,12)}
  }else if(sc==3){
   // BLOOM: a held breath, the opening, then the whole band with the organ's rotor spinning up
   const full=j>7&&j<20,v=j<4?.3:j<8?.4+.05*(j-4):full?1:.55-.07*(j-20);
   ch.slice(1,4).concat(full?[ch[1]+12,ch[2]+12]:[]).map(m=>organ(e(0,.02),m,n*E*1.01,(full?.085:.05)*(.6+v*.5)));
   organ(e(0),ch[0],n*E,.07*v);
   pad(2,.05+.07*v,12);j>3&&pad(1,.05+.05*v,0);
   j<4?pl(e(0),ch[2]+12,.35,1,.3):(pick(1,.3+.3*v,-.35,j%2),pick(0,.25+.25*v,.4,1-j%2));
   j>3&&bass(.5+.2*v,full?(j%4>2?[0,-1,2,4,-1,3]:j%2?[0,-1,4,0,-1,4]:[0,-1,-1,4,-1,0]):[0]);
   if(full){
    // the kit, played with sticks at last: kick, snare on the second pulse, ride
    hd(e(0),50,.85,.1,0,2.4);j%2&&hd(e(2.5),50,.4,.1,0,2.4);
    ns(e(3),'highpass',1700,.7,.3,.002,.07);hd(e(3),190,.3,.05);
    for(let k=0;k<6;k++)ns(e(k,.015),'bandpass',7800,.9,(k%3?.05:.085),.002,k%3?.05:.11,.35);
    tamb(.035);
    j%4==3&&[4,4.5,5,5.5].map((k,i)=>hd(e(k),[262,220,180,150][i],.5+.08*i,.13,i*.3-.45));
    j%8==0&&ns(t,'highpass',4200,.5,.2,.004,.6,-.3);
    tune(j<16?TH[j-8]:[[4,3,7,3],[8,3,9,3],[11,6],[9,2,8,1,7,3]][j-16],flute,12,.25);
    j>15&&tune(TH[j-16],(t,m,d,v)=>mel(t,m,d,v,0,.4),12,.14);
   }else j>3&&hands(.3*v+.1);
   j==7&&(swell(.2,1.75,1),tune([4,1,5,1,7,1,9,1,11,2],flute,12,.15));j==3&&swell(.08,1.7);
   (j==8||j==16)&&harp(.35);full&&shake(.03);j<8&&reed(t,ch[1],n*E,.03+.01*j);
   j>3&&drone(.05+.05*v);
   // glockenspiel like pollen; the organ answering the flute; a second flute a third under the first
   j%2||[0,1,2,4].map((k,i)=>bell(e(k),ch[[3,2,3,1][i]]+12,0,.2+.1*v));
   full&&tune(OL[(j-8)%8],(t,m,d,v)=>m>60&&organ(t,m,d,v),12,.075);
   full&&j>11&&tune(CL[j%4],(t,m,d,v)=>mel(t,m,d,v,2,.3),0,.1);
   full&&(strum(.5),ghost(),j%2&&hd(e(5),50,.3,.1,0,2.4));
   j==4&&rev(t,ch[2]+12,.2,.2);j==8&&rev(t,ch[3]+12,.25,-.2);
   j>11&&j<16&&tune(TH[j-8].map((x,i)=>i%2?x:x-2),flute,12,.13);
   full&&j%4==3&&roll(.4);full&&(bayan(1.5,.35),j%8==4&&bell(t,ch[0]+12,0,.5));
   j==8&&[0,1,2].map(i=>bell(t+i*.02,ch[i+1]+12,0,.45));
   // the flute trills over the release
   j>17&&j<20&&[0,.5,1,1.5,2,2.5].map(k=>flute(e(k+3),dg(k%1?12:11,12),E*.45,.11));
   j>19&&j<23&&tune(TH[j-20],flute,12,.18);
   // tape strings come down the scale as the seeds go up
   j>15&&j<20&&tune([[11,6],[9,6],[8,3,7,3],[6,6]][j-16],(t,m,d,v)=>mel(t,m,d,v,1,-.4),12,.1);
  }else if(sc==4){
   // SKY: the band lets go; 12-string, tape flutes, a few hand-drum touches
   pick(1,.42-.012*j,-.25,j%2);pad(0,.085-.003*j,12);bass(.45,[0]);
   j<8&&hands(.22-.02*j);
   j<4&&tune(CL[j],(t,m,d,v)=>mel(t,m,d,v,2,-.3),0,.07);j==0&&(strum(.4),harp(.25));
   j%4||reed(t,50,n*E*4,.045);
   j>7&&tune(TH[j-8],(t,m,d,v)=>pl(t,m+12,v,1,.3),0,.22);
   j>3&&j<8&&tune(TH[j-4],flute,12,.17);
   j>8&&j<11&&tune([[7,3,6,3],[4,6]][j-9],flute,12,.14);j==6&&call(4,.06);j<8&&j%2&&bayan(3,.2);
   j%2&&j<8&&tune(TH[j%8].slice(0,4),bell,12,.25);j<6&&drone(.06-.01*j);
   j>7&&bell(e(rnd()*5|0),ch[1+j%3]+24,0,.2);j==11&&harp(.2);
  }else{
   // ENDING: the first guitar and the flute again; then night, with the heartbeat from underground;
   // then morning, the band coming back in a few bars as the new plant grows, and one high note for the seed
   j<6?pick(0,.5-.03*j,-.15,j%2):j<8?(pl(e(0),ch[0],.4,0,-.2),hd(e(0),55,.3,.2,0,2),hd(e(1.1),50,.2,.2,0,2),j>6&&rev(t+n*E,69,.14,.3)):
    j<11&&(pick(0,.4+.05*(j-8),-.2,j%2),pick(1,.2+.08*(j-8),.4,1-j%2),pad(0,.05+.02*(j-8),12),bass(.45,[0]));
   j>0&&j<5&&tune(TH[j-1],flute,12,.17);
   j>2&&j<5&&tune(TH[j-1].map((x,i)=>i%2?x:x+2),(t,m,d,v)=>mel(t,m,d,v,0,.4),12,.07);
   j%4||j>7||reed(t,50,n*E*4,.035);
   j==8&&(harp(.25),tune(TH[4],bell,12,.25),call(4,.07));j==9&&(tune(TH[5],flute,12,.18),call(5,.06));
   if(j==10){strum(.5);harp(.3);pad(2,.1,12);tune([9,3,11,3],flute,12,.2)}
   if(j==11){[38,45,57,62,66,74].map((m,i)=>pl(t+i*.07,m,.4,0,i*.1-.3));bell(t+.5,86,0,.3);mel(t,74,4.5,.08,0,.2,1)}
  }
 },
 sched=b=>{bag=[];if(b>6&&BAGS[b-7]){BAGS[b-7].forEach(n=>n.disconnect());BAGS[b-7]=0}BAGS[b]=bag;bar(b,base+T[b])};
 sched.out=comp;return sched}
function live(A,from=0){const base=A.currentTime+.15-from,sched=setup(A,base);let b=0;while(T[b]<from-.001)b++;
 const tick=()=>{while(b<BARS&&base+T[b]<A.currentTime+1.2)sched(b++)};tick();const iv=setInterval(tick,100);
 return{base,stop(){clearInterval(iv);sched.out.disconnect()}}}
function render(){const SR=44100,A=new OfflineAudioContext(2,SR*LEN|0,SR),sched=setup(A,0);sched(0);
 for(let b=1;b<BARS;b++)A.suspend(((T[b]-.5)*SR/128|0)*128/SR).then(()=>{sched(b);A.resume()});
 return A.startRendering()}
return{live,render,BAR:1.8,BARS,LEN,T,S}})();
