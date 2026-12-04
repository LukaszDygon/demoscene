// Soundtrack: 112 BPM library funk in F, lifting a tone to G when the paint goes on (bar 50).
// The factory is part of the rhythm section: every machine sound sits on the grid the pictures use.
var SONG=(()=>{
const BPM=112,BAR=240/BPM,BARS=96,LEN=BARS*BAR+5,S=BAR/16,{min,max}=Math,
fq=n=>440*2**((n-69)/12),hx=c=>parseInt(c,16),
// chords: bass note, then the voicing (MIDI numbers, written in F)
CH=[[41,57,60,64,67],[39,55,58,62,65],[37,53,56,60,63],[39,55,58,60,65],[43,53,57,58,62],[36,52,58,62,69],[34,57,62,65,69],[36,58,62,65,67],[38,60,64,67,69]],
// one chord per bar: Fmaj9 0, Ebmaj9 1, Dbmaj9 2, Eb6/9 3, Gm9 4, C13 5, Bbmaj7 6, C9sus 7, D9sus 8
PR='001127'+'4455445545'+'012301230123'+'01230123670367'+'01230168'+'01230123'+'44554577'+'01230123'+'67'+'0123'+'67'+'0022330000'+'0120',
// melodies: pairs of sixteenth-step (hex) and note (a = middle C, one letter per semitone)
TA=['0j3m6r8q','0o3k6h8kco','0m3i6r8p','0r3t6watcreo','0v3t6q8mcjem','0o3r6t8w','0u3r6p8mciem','0p4r8tcy'],
TB=['0m2m3j6raqcm','2k6oaret','0i3m6p8rbpem','0k3m6p8t','','0t3r6o8kcoer','0o3r6vcy','0v2t4q6o8qatcvex'],
TT=['0j3m6r8q','0m6j8m','0o3k6h8k','0k6o8r','0m3i6r8p','0o4m8k'],
TE=['0j8m','0q','0r8p','0m','0o8r','0t','0v','8r','0q',''],
TZ=['0j3m6r8q','0o3k6h8k','0m3r6u','0y'],
TC=['0v','0tcr','0u','0t8w','0y','0wct','0y','8wcy'];
// Builds the graph on ctx with song time 0 at context time `base`. Returns sched(barIndex).
function setup(A,base){
 const SR=A.sampleRate;let bag=[];const BAGS=[],keep=n=>(bag.push(n),n),
 G=(v,...to)=>{const g=keep(A.createGain());g.gain.value=v;to.map(n=>g.connect(n));return g},
 O=(ty,f,t,e,...to)=>{const o=keep(A.createOscillator());o.type=ty;o.frequency.value=f;to.map(n=>o.connect(n));o.start(t);o.stop(e);return o},
 FL=(ty,f,q,...to)=>{const b=keep(A.createBiquadFilter());b.type=ty;b.frequency.value=f;b.Q.value=q;to.map(n=>b.connect(n));return b},
 // gain envelope: up to v in a seconds, held until h, then released over about r
 EG=(t,v,a,h,r,...to)=>{const g=G(0,...to);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setTargetAtTime(0,t+max(h,a),r/3);return g},
 // --- master chain and shared effects (long-lived) ---
 comp=A.createDynamicsCompressor(),out=G(.54,comp),rv=A.createConvolver(),rvIn=G(1,rv),dl=A.createDelay(1),dlIn=G(.5,dl),
 ir=A.createBuffer(2,SR*1.7,SR),nz=A.createBuffer(1,SR,SR),nd=nz.getChannelData(0),
 PN=(p,v,to)=>{const n=A.createStereoPanner();n.pan.value=p;n.connect(to);return G(v,n)},
 px=G(.85,out),bb=G(.55,out),trm=PN(-.3,.8,out),vb=PN(.15,1.1,out),mb=PN(-.15,1.4,out),sy=PN(.3,1,out),pl=PN(-.7,1,px),pr=PN(.7,1,px);vb.connect(dlIn);/*DBG*/[px,bb,trm,vb,mb,sy].map((g,i)=>g.gain.value*=(self.SOLO||63)>>i&1);/*END*/
 comp.threshold.value=-9;comp.knee.value=6;comp.ratio.value=3;comp.attack.value=.004;comp.release.value=.14;comp.connect(A.destination);
 for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/SR*3.4)}
 for(let i=0;i<SR;i++)nd[i]=Math.random()*2-1;
 rv.buffer=ir;rv.connect(G(.5,out));dl.delayTime.value=S*3;dl.connect(G(.4,dl));dl.connect(PN(-.5,.35,out));dl.connect(G(.3,rvIn));
 trm.connect(G(.25,rvIn));vb.connect(G(.4,rvIn));mb.connect(G(.25,rvIn));
 O('sine',4.6,max(0,base),max(0,base)+LEN,G(.12,trm.gain));          // tremolo on the electric piano
 // --- voices ---
 // a tone with a pitch sweep and a decaying envelope
 const T=(t,d,f0,f1,v,ty='sine',rt=d,to=px)=>{const o=O(ty,f0,t,t+d*2+.05,EG(t,v,.002,.002,d,to));o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+rt)},
 // filtered noise with a filter sweep
 N=(t,d,f0,f1,q,v,ty='bandpass',a=.002,to=px)=>{const s=keep(A.createBufferSource()),b=FL(ty,f0,q,EG(t,v,a,a,d,to));s.buffer=nz;s.loop=!0;s.connect(b);
  b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(f1,t+d+a);s.start(t,Math.random()*.9);s.stop(t+d*2+a+.05)},
 kick=(t,v)=>{T(t,.2,160,44,v,'sine',.09);N(t,.01,3000,3000,1,v*.2,'highpass')},
 snare=(t,v)=>{N(t,.13,1900,1500,.8,v*.8);T(t,.07,230,170,v*.5,'triangle')},
 hat=(t,v,o)=>N(t,o?.16:.035,9000,9000,1,v*.3,'highpass',.002,o?pl:pr),
 tick=(t,v,i)=>{T(t,.012,i&1?3100:2600,2000,v,'square',.012,i&1?pl:pr);N(t,.015,6000,6000,3,v,'bandpass',.002,i&1?pl:pr)},                     // the nail header
 clunk=(t,v)=>{T(t,.07,520,490,v*.3,'square');T(t,.09,787,760,v*.2,'square');T(t,.15,110,60,v,'sine',.08);N(t,.04,1200,800,1,v*.5)},
 thunk=(t,v,f=95)=>{T(t,.16,f,f*.5,v,'sine',.12);N(t,.05,400,200,.7,v*.6,'lowpass')},              // something heavy set down
 hiss=(t,v,d=.3)=>N(t,d,7000,5000,.5,v,'highpass'),                                                   // pneumatics
 knock=(t,v,f,to)=>{T(t,.05,f,f*.97,v,'sine',.05,to);T(t,.02,f*2.7,f*2.6,v*.4,'sine',.02,to)},                                       // wood on wood
 zing=(t,v)=>{N(t,.5,900,4200,4,v,'bandpass',.25);T(t,.5,160,420,v*.25,'sawtooth',.7)},              // the gang saw
 // a held, filtered sawtooth: router, tilt motor
 whir=(t,d,f0,f1,fc,v)=>{const o=O('sawtooth',f0,t,t+d+.6,FL('bandpass',fc,3,EG(t,v,.2,d,.25,px)));o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f1,t+d)},
 bass=(t,n,d,v)=>{const f=fq(n),lp=FL('lowpass',1300,3,EG(t,v,.004,d,.08,bb));lp.frequency.setValueAtTime(1400,t);lp.frequency.exponentialRampToValueAtTime(240,t+.2);
  O('sawtooth',f,t,t+d+.4,lp);O('triangle',f,t,t+d+.4,G(1.4,lp))},
 // electric piano: a sine carrier, frequency-modulated by a second sine whose depth dies away, plus a short tine
 ep=(t,n,d,v)=>{const f=fq(n),c=O('sine',f,t,t+d+1,EG(t,v,.004,d,.3,trm)),mi=EG(t,f*1.7,.002,.002,.45);mi.connect(c.frequency);O('sine',f,t,t+d+1,mi);T(t,.1,f*4,f*4,v*.12,'sine',.1,trm)},
 clav=(t,n,v)=>{const f=fq(n),b=FL('bandpass',f*3,1.5,EG(t,v,.002,.03,.1,sy));O('square',f,t,t+.3,b);O('sawtooth',f*1.005,t,t+.3,b)},
 vib=(t,n,d,v)=>{const f=fq(n);T(t,d,f,f,v,'sine',d,vb);T(t,d*.3,f*4,f*4,v*.22,'sine',d,vb);T(t,.03,f*10,f*10,v*.1,'sine',.03,vb)},
 mar=(t,n,v)=>{const f=fq(n);T(t,.2,f,f,v,'sine',.2,mb);T(t,.04,f*4,f*4,v*.5,'sine',.04,mb)},
 brass=(t,n,d,v)=>{const f=fq(n),lp=FL('lowpass',500,1,EG(t,v,.03,d,.1,sy,rvIn));lp.frequency.setValueAtTime(500,t);lp.frequency.linearRampToValueAtTime(3000,t+.06);lp.frequency.setTargetAtTime(1500,t+.06,.15);
  O('sawtooth',f*1.004,t,t+d+.5,lp);O('sawtooth',f*.996,t,t+d+.5,lp)},
 pad=(t,ns,d,v)=>{const lp=FL('lowpass',1500,.5,EG(t,v,.5,d,.9,sy,rvIn));ns.map(n=>{const f=fq(n);O('sawtooth',f*1.006,t,t+d+3,lp);O('sawtooth',f*.994,t,t+d+3,lp)})},
 flute=(t,n,d,v)=>{const f=fq(n),o=O('sine',f,t,t+d+.6,EG(t,v,.05,d,.2,sy,rvIn));O('sine',5.5,t,t+d+.6,G(f*.007,o.frequency));N(t,d,f*2,f*2,2,v*.25,'bandpass',.05,sy)},
 horn=t=>{const lp=FL('lowpass',1500,1,EG(t,.05,.03,.5,.1,sy,rvIn));O('square',311,t,t+1,lp);O('square',392,t,t+1,lp)};
 // --- arrangement: everything for bar b, which starts at context time t ---
 function bar(b,t){
  const c=CH[PR[b]],K=b<50?0:2,r=c[0]+K,vo=c.slice(1).map(n=>n+K),at=i=>t+i*S,
  pat=(s,f)=>{for(let i=0;i<16;i++)s[i]!='.'&&f(at(i),s[i]=='x'?1:.4,i)},
  mel=(s,f)=>{for(let i=0;i<s.length;i+=2){const a=hx(s[i]);f(at(a),s.charCodeAt(i+1)-37+K,((i+2<s.length?hx(s[i+2]):16)-a)*S)}},
  bs=(s,v=.2)=>{for(let i=0;i<s.length;i+=3)bass(at(hx(s[i])),r+hx(s[i+1]),hx(s[i+2])*S*.9,v)},
  ch=(i,d,v)=>vo.map((n,k)=>ep(at(i)+k*.008,n,d,v)),
  roll=(a,v)=>{for(let i=a;i<16;i++)snare(at(i),v*(.3+.7*(i-a)/(16-a)))},
  grv=b>15&&b<58&&b!=46&&b!=32&&b!=33||b>65&&b<74||b>75&&b<82,full=b>49&&b<58||b>65&&b<74||b>75&&b<82;
  // drums
  if(grv){pat('x..x..x...x.....',(t,v)=>kick(t,.9));pat('....x..o....x..o',(t,v)=>snare(t,.5*v));pat('x.x.x.x.x.x.x.xx',(t,v,i)=>hat(t,i%4?.5:.8,i==14&&b&1));
   full&&(pat('....x.......x...',t=>{N(t,.09,1300,1100,1.5,.22);N(t+.012,.09,1500,1200,1.5,.18)}),pat('.x.x.x.x.x.x.x.x',t=>hat(t,.25)),pat('....x.......x...',t=>N(t,.07,8000,6000,1,.1,'highpass',.002,pl)),        // tambourine
    pat('..x..x.x..x..xx.',(t,v,i)=>N(t,.035,i&2?1900:900,i&2?800:2200,5,.16,'bandpass',.002,pr)));                             // wah guitar scratches
   b>27&&pat('o.x.o.xxo.x.oxx.',(t,v,i)=>knock(t,.13*(v+.6),v<1?196:i&1?330:294,i&4?pl:pr))}                                   // congas
  else if(b>9&&b<16||b==32||b==33||b>57&&b<66){const f=b>57;for(let i=0;i<16;i+=f?4:8)kick(at(i),.8);
   if(f)pat('..x...x...x...x.',t=>hat(t,.6,1));else knock(at(4),.22,1250),knock(at(12),.22,1250)}
  else if(b==46)kick(t,.9),pat('x.x.x.x.x.x.x.x.',t=>hat(t,.5));
  else if(b==74||b==75)b&1||kick(t,.9),pat('xxxxxxxxxxxxxxxx',(t,v,i)=>hat(t,i%4?.3:.5));
  else if(b>81&&b<90)kick(t,.7),kick(at(10),.5),knock(at(8),.2,1250),pat('x...x...x...x...',t=>hat(t,.35));
  else if(b>1&&b<6||b>91&&b<95)pat('x...x...x...x...',t=>hat(t,.3));
  if(b==27||b==41||b==57||b==73||b==81)roll(12,.5),[7,9,10,11].map((n,i)=>bass(at(12+i),r+n,S*.8,.2));
  if(b==49||b==75)roll(8,.55);
  [16,28,42,50,66,76].includes(b)&&[pl,pr].map(p=>N(t,1.1,6500,4500,.4,.1,'highpass',.002,p));        // crash
  b==49&&[74,76,78,81].map((n,i)=>brass(at(12+i),n,S*.9,.05));
  if(b==49||b==64)N(t,.1,300,7000,1,.07,'bandpass',BAR*(b>50?1.95:.95));       // riser
  if(b>61&&b<66)b>63?roll(b>64?0:8,b>64?.6:.4):(snare(at(4),.4),snare(at(12),.4));
  if(b==95)kick(t,1),N(t,1.6,7000,5000,.5,.12,'highpass');
  // bass
  grv?bs(b&1?'003302602871a02c71ec2':'0033026c1802a71ba2ec2'):b>7&&b<16?bs('002302802a02e72'):b==32||b==33||b==46?bs('003803'):b>57&&b<66?bs('002202402602802a02c02e02',.17):
  b>81&&b<92?bs('00aa75',.13):(b>1&&b<6||b==74||b==75||b>91)&&bs('00e');
  // electric piano
  if(b<6||b>81){ch(0,BAR*.95,.085);if(b>81&&b<90)for(let i=4;i<16;i+=2)ep(at(i),vo[i/2%4]+12,S*3,.03)}
  else if(grv)ch(0,S*2.5,.1),ch(6,S*1.5,.08),ch(11,S*2,.09);
  else if(b>9&&b<16||b==32||b==33)ch(6,S*1.5,.08),ch(14,S*1.5,.08);
  else if(b>57&&b<66)for(let i=0;i<16;i++)ep(at(i),vo[i%4]+12*(i%8>3),S*1.5,.055);
  else if(b==74||b==75||b==46)ch(0,BAR*.9,.08);
  // clavinet riff
  grv&&(b<28||b>65)&&pat('x.xx.x.xx.x.xx.x',(t,v,i)=>clav(t,r+24+[0,0,7,0,10,0,7,12][i%8],.06));
  // brass section: stabs in the choruses, a rising line into the site
  full&&[0,6,11].map(i=>vo.slice(1).map(n=>brass(at(i),n,S*1.3,.022)));
  b>61&&b<66&&brass(t,vo[b&3]+12,BAR*.9,.02+.012*(b-62));
  // strings
  (full||b>81&&b<95||b==74||b==75)&&pad(t,vo,BAR*(b>93?2:1),b>81?.05:.035);
  // tunes
  b<6&&mel(TT[b],(t,n)=>vib(t,n,1.2,.16));
  b>11&&b<16&&mel(PR[b]>4?'0e3k6o8vcqem':'0h3k6o8rcoek',(t,n)=>mar(t,n,.09));
  b>19&&b<28&&mel(TA[b&3],(t,n)=>mar(t,n-12,.1));        // the tune, hinted at an octave down
  b>27&&b<36&&mel(TA[b-28],(t,n)=>{vib(t,n,.9,.15);mar(t,n,.12)});
  b>41&&b<50&&mel(TB[b-42],(t,n,d)=>{brass(t,n-12,min(d,S*3)*.8,.06);mar(t,n,.14)});
  (b>49&&b<58||b>65&&b<74)&&mel(TA[(b-50)%8],(t,n,d)=>{vib(t,n,.9,.15);mar(t,n,.1);b<58&&vib(t,n+12,.5,.04);b>65&&brass(t,n-12,min(d,S*4)*.8,.05)});
  b>65&&b<74&&mel(TC[b-66],(t,n,d)=>flute(t,n,d*.9,.035));
  b>57&&b<62&&mel(['0h6k8o','0rco','0e6k8o','0qcm'][b-58],(t,n)=>vib(t,n,1.4,.11));
  b>81&&b<92&&mel(TE[b-82],(t,n)=>vib(t,n,2.2,.16));
  b>91&&mel(TZ[b-92],(t,n)=>{vib(t,n,b>94?4:1.4,.17);mar(t,n,.1)});
  b==95&&(vo.map(n=>vib(t,n+12,4,.08)),[0,1,2,3,4,5,6,7].map(i=>vib(at(i),vo[i%4]+12*(2+(i>>2)),2.5,.04)));
  // --- location sound: the hall's hum indoors, birds outside ---
  b>5&&b<62&&N(t,BAR,150,170,.7,.05,'lowpass',.5);
  b>61&&b<82&&[2,9].map(i=>{const f=2700+b*137%1100,u=at(i+b%4);T(u,.05,f,f*1.5,.016,'sine',.05,pl);T(u+.09,.06,f*1.25,f*1.8,.016,'sine',.06,pl);T(u+.2,.05,f,f*1.4,.012,'sine',.05,pl)});
  [6,16,28,42,58,66,82].includes(b)&&vo.map((n,k)=>vib(at(k),n+12,1.6,.07));                       // a chime opens each chapter
  b>81&&b<92&&pat('x.x.x.x.........',(t,v,i)=>N(t,.03,7000,9000,2,.02,'highpass',.002,pr));        // a lawn sprinkler
  // --- the factory ---
  if(b>5&&b<16)for(let i=0;i<16;i+=b<8?2:1)tick(at(i),i%4?.05:.09,i);                 // nails: 8ths, then 448 a minute
  if(b>15&&b<28)zing(t,.1),b>16&&clunk(at(12),.22);                                     // a log through the saw on every downbeat, the grade stamp on beat 4
  if(b>27&&b<32)for(let i=b>28?0:1;i<4;i++)knock(at(i*4),.3,i&1?880:740);              // a stud per beat
  b==32&&knock(t,.3,740);
  if(b==32||b==33)for(let i=0;i<16;i++)N(at(i),.025,3500,2500,1,.2,'highpass'),T(at(i),.03,150,80,.3);   // nail guns
  if(b==34)for(let i=0;i<4;i++)thunk(at(i*4),.5),hiss(at(i*4)+.03,.06);                // sheathing
  b==35&&(whir(t,BAR*1.9,290,330,1900,.035),N(t,BAR*1.8,2400,3000,2,.03,'bandpass',.2));   // router
  b==37&&hiss(t,.1,.5);b==38&&(clunk(t,.42),clunk(at(10),.3));b==39&&whir(t,BAR*1.4,80,170,600,.05);     // lift, window, tilt
  if(b==43)for(let i=0;i<4;i++)thunk(at(i*4),.7,i&1?80:95);                            // four walls
  b==44&&[0,4,8].map(i=>thunk(at(i),.4));b==45&&[0,4,8].map(i=>thunk(at(i),.35,130));     // partitions, garage, then sofa, bed and table
  if(b==46)for(let i=0;i<8;i++)mar(at(i*2),[81,79,77,76,74,72,70,69][i],.16),knock(at(i*2),.15,600);   // trusses, as a falling scale
  b==47&&(mar(t,67,.16),knock(t,.15,600),thunk(at(8),.5),thunk(at(12),.5));
  if(b==48||b==49)for(let i=0;i<(b&1?8:16);i++)N(at(i),.02,5200,4200,2,.03+.004*i);    // shingles
  b>49&&b<53&&N(t,BAR*.8,2500,3500,.3,.03,'bandpass',.4);                               // paint
  b==54&&clunk(at(8),.5);b==55&&thunk(t,.5);
  if(b==56||b==57){b&1?vib(at(8),98,1.5,.1):clunk(t,.5);[8,12,0,4].map((i,k)=>(k<2)^(b&1)&&T(at(i),.12,330+k*60,660+k*120,.2,'sine',.03))}   // chimney, shutters, porch light
  if(b>57&&b<62){for(let i=0;i<16;i++)tick(at(i),.03,i);thunk(at(8),.3);zing(t,.04)}  // the whole plant
  (b==63||b==65)&&horn(t);b==62&&whir(t,BAR*3.8,85,48,170,.1);                              // lorries pulling out
  b>57&&b<62&&[4,12].map(i=>T(at(i),.09,1050,1050,.012,'square',.09,pl));                           // a forklift reversing somewhere
  b>65&&b<70&&N(t,BAR,90,140,1,.3,'lowpass',.3);                                        // paver
  if(b>69&&b<74)for(let i=0;i<(b<73?16:12);i++)thunk(at(i),i%4?.3:.55,[98,82,110,73][i%4]);   // houses, sixteen to the bar
  b==74&&N(t,BAR*1.8,700,5200,1.2,.1,'bandpass',.4);                                    // lawn
  if(b>75&&b<80)for(let i=0;i<(b<79?16:12);i++){mar(at(i),[...vo,...vo.map(n=>n+12)][[0,2,4,1,3,5,2,4,6,3,5,7,4,6,5,3][i]]+12,.13);T(at(i),.05,300,900,.05,'sine',.03)}   // trees
  b==80&&[8,10].map(i=>T(at(i),.07,660,660,.05,'square'));b==81&&[4,6].map(i=>T(at(i),.07,550,550,.05,'square'));   // cars
  if(b>83&&b<88)for(let i=0;i<16;i+=2)vib(at(i),vo[(i*5+b*3)%4]+24,1,.045);            // windows
  b==86&&vo.map(n=>vib(at(8),n+12,2,.07));                                              // street lamps
  if(b>83)for(const i of[3,11])for(let k=0;k<3;k++)T(at(i)+k*.07+b%2*.1,.03,4300,4300,.012);   // crickets
 }
 function sched(b){bag=[];
  if(b>2&&BAGS[b-3]){BAGS[b-3].map(n=>n.disconnect());BAGS[b-3]=0}      // prune nodes from 3 bars ago
  BAGS[b]=bag;bar(b,base+b*BAR)}
 bag=[];sched.out=comp;return sched}
// live: schedule each bar about 1.2 s before it plays, so sound starts within a second of the click
function live(A,from=0){const base=A.currentTime+.15-from,sched=setup(A,base);let b=Math.ceil(from/BAR-.001);
 const tick=()=>{while(b<BARS&&base+b*BAR<A.currentTime+1.2)sched(b++)};tick();const iv=setInterval(tick,100);
 return{base,stop(){clearInterval(iv);sched.out.disconnect()}}}
// offline: the same code, bars injected through suspend() so the graph stays small
function render(){const SR=44100,A=new OfflineAudioContext(2,SR*LEN|0,SR),sched=setup(A,0);sched(0);
 for(let b=1;b<BARS;b++)A.suspend(((b*BAR-.5)*SR/128|0)*128/SR).then(()=>{sched(b);A.resume()});
 return A.startRendering()}
return{live,render,BPM,BAR,BARS,LEN}})();
