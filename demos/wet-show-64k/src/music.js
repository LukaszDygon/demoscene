// WET SHOW soundtrack: raga rock in Bhimpalasi, just intonation, Sa = D (294 Hz sitar, 147 Hz drone).
// Every sound is a buffer synthesised at start (jawari strings, tabla, kit, organ) and performed by one scheduler
// through tape echo, plate, sympathetic comb strings, fuzz and a through-zero flanger. Same code live and offline.
var SONG=(()=>{
const BAR=2,BARS=113,LEN=BAR*BARS,TD=11,TS=28,TG=38,bt=[];
// tempo map: beat times from the gat on. 63 beats of rupak (9x7), 68 of rock (17x4), 64 order, 64 jhala
for(let i=0,t=TG;i<262;i++){bt[i]=t;t+=60/(i<63?96+i/8:i<131?112+(i-63)/17:i<195?116+(i-131)*.28:134+(i-195)*.6)}
const TC=bt[63],TO=bt[131],TM=bt[195],TB=bt[259],TK=TB+20,TE=TK+32,T=[0,TD,TS,TG,TC,TO,TM,TB,TK,TE],
H=[[],[],[],[],[],[],[],[],[]],E=[],
bT=b=>{const i=b|0;return b<0?TG+b*.625:bt[i]+(bt[i+1]-bt[i])*(b-i)},
SC=[1,9/8,6/5,4/3,3/2,5/3,9/5],R=n=>SC[(n%7+7)%7]*2**Math.floor(n/7);
let sd=5;
const rn=()=>(sd=sd*16807%2147483647)/2147483647,gs=()=>(rn()+rn()+rn()-1.5)*2,
// event: [time, buffer, gain, rate, bus, glides, stop]
ev=(t,k,g,r,b,gl,st)=>{const e=[t,k,g,r,b,gl||[],st];E.push(e);return e},
// melodic line. s r g m p d n = middle octave, capitals the upper, a comma before = the lower.
// - hold, . damp, ~x meend (bend the ringing string to x), c chikari, [ ] double speed, ^ accent
// bus 0 sitar (one buffer per scale note), 8 the same backwards; the others repitch one buffer:
// 5 fuzz bass, 10 flute (looped, so it needs a . to stop), 11 a wordless voice (looped)
KY={5:['b',1],6:['o2',1],10:['f',.5],11:['x1',1]},
line=(str,tf,u,vol,bus=0,j=.007)=>{let last,st=1,gl,ac=1,oc=0;
  for(const c of str){
    if(c=='[')st/=2;else if(c==']')st*=2;else if(c=='~')gl=1;else if(c=='^')ac=1.35;else if(c==',')oc=-7;
    else{const t=tf(u)+gs()*j;
      if(c=='.'){if(last)last[6]=t;last=0}
      else if(c=='c')ev(t,'c',vol*(.35+.2*rn()),1,0),H[6].push([t,1]);
      else if(c!='-'){const l=c.toLowerCase(),n='srgmpdn'.indexOf(l)+(l!=c?7:0)+oc;
        if(gl&&last)last[5].push([t-last[0],R(n)/R(last.n),.05+.05*rn()]);
        else{if(last)last[6]=t;
          const m=KY[bus];
          last=bus==8?ev(t-1.4,'v'+n,vol,1,8):ev(t,m?m[0]:'q'+n,vol*ac*(.75+.3*rn()+(u%2?0:.12)),m?R(n)*m[1]:1,bus);last.n=n;
          bus||H[0].push([t,n]);bus==10&&H[4].push([t,1])}
        gl=oc=0;ac=1}
      u+=st}}
  return u},
// percussion line: one character per step, a table says which buffers a character strikes
perc=(str,tf,u,vol,M,bus,j)=>{let st=1;
  for(const c of str){
    if(c=='[')st/=2;else if(c==']')st*=2;
    else{const m=M[c];if(m){const t=tf(u)+gs()*j;
      for(let i=0;i<m.length;i+=3){const g=vol*m[i+1]*(.7+.4*rn()+(u?0:.2));
        ev(t,m[i],g,m[i+2]*(1+.004*gs()),bus,m[i]=='ge'?[[.015,1.2+.35*rn(),.04],[.14,.97,.12]]:0);
        if(bus==3)H[m[i]=='ge'?2:1].push([t,g]);else if(m[i]=='K')H[2].push([t,g]);else if(m[i]=='C')H[3].push([t,1])}}
      u+=st}}},
// twelve-string guitar: the open drone Sa Pa Sa Pa Sa (m: Ma for the upper Pa), the top courses doubled at the octave.
// d u = down and up strokes, capitals accented; the strings ring until the next stroke
jang=(str,tf,u,vol)=>{for(const c of str){if(c!='-'){const l=c.toLowerCase(),t=tf(u)+gs()*.009,g=vol*(c<'a'?1.25:.8);
  H[5].push([t,g]);
  [1,1.5,2,l=='m'?2.667:3,4].map((r,i)=>{const d=(l=='u'?4-i:i)*.012,e=ev(t+d,'g',g*(.7+.3*rn()),r,9);e[6]=tf(u+1.9);
    if(i>1)ev(t+d+.005,'g',g*.4,r*2,9)[6]=tf(u+1.9)})}u++}},
// tabla bols: D dha, d dhin, n na, t tin, u tun, k te, g ge, x ke
TA={D:['na',1,1,'ge',1,1],d:['ti',.9,1,'ge',.9,1],n:['na',.9,1],t:['ti',.9,1],u:['tu',1,1],k:['te',.6,1],g:['ge',1,1],x:['ke',.7,1]},
// kit: K kick, S snare, s ghost, h hat, o open hat, r ride, C crash, T t tom high/low, j tambourine
KI={K:['K',.85,1],S:['S',1,1],s:['S',.25,1.05],h:['h',.5,1],o:['o',.5,1],r:['r',.5,1],C:['C',.8,1,'K',.8,1],T:['T',.9,1.3],t:['T',1,.9],j:['j',.5,1],i:['z',.5,1],c:['cp',.7,1],
 B:['K',1,1,'r',.5,1],Z:['S',1,1,'r',.5,1,'j',.5,1],z:['S',.25,1,'r',.4,1]},
// ---------- the score ----------
// free time (alap): unit of about half a second, breathing
fr=(t0,un)=>u=>t0+u*un*(1+.04*Math.sin(u*.7)),
// metered: units are half beats counted from beat b0
mt=b0=>u=>bT(b0+u/2);
// tanpura all the way through: Pa, Sa, Sa, low Sa, never quite regular
for(let t=.4,i=0;t<TE+3;i++){
  ev(t,'t'+i%4,(.5+.1*rn())*Math.min(1,t/9)*(t>TE-6?Math.max(0,(TE+3-t)/9):1),1,1+i%2);H[7].push([t,1]);
  t+=(i%4==3?1.45:1.12)+gs()*.03}
// swarmandal: the lamp warms
for(let i=0;i<15;i++)ev(3.2+i*.085+i*i*.004,'q'+(11-i),.5+.03*i,1,7);
// alap: the drop lands on the low Sa
line(',s-------.',fr(TD,.5),0,1);
// (a voice far off holds the same note)
line(',s---------.',fr(TD+.6,.5),0,.5,11,.05);
// the harp again where the story turns: the split, the first downbeat, the mandala
[TS,TG,TM,TO,TK].map((t,k)=>{for(let i=0;i<11;i++)ev(t+i*.07,'q'+(k?i:10-i),.3+.02*i,1,7)});
line(',n-s---.,n~s--g~m-----.',fr(15.6,.32),0,.75);
[15.6,21.9,TK+3,TK+10.6].map(t=>ev(t-.04,'q-7',.3,1,0));
line('m~g-m-p--.',fr(21.9,.36),0,.8);
// it trembles: Ma against the chikari, faster and faster, and the string is pulled up to the high Sa as it parts
line('mcmcmcmc[mcmcmcmcmcmcmcmcmcm~p~n]',u=>25.5+2.5*(u/18.5)**.8,0,.8);
line('^S-------.',fr(TS,.5),0,1.1);
perc('g--u',fr(TS+.02,.35),0,.9,TA,3,.01);
// two voices: the string and the drum answer each other
perc('g-u-nkkn--d',fr(29.9,.19),0,.8,TA,3,.01);
line('n~S-ndp-m~g-m---.',fr(31.4,.17),0,.8);
perc('[kkxk]D-gn-u--',fr(34.3,.18),0,.85,TA,3,.01);
line('gmp.gmp.gmp',mt(-5.5),0,.85);
// gat in rupak tal (7 = 3+2+2): nine cycles
['m-gmp-mgm-grs-',',nsgmp-ndp-m~gm-','m-gmp-mgm~gmgrs','gmpnS-nSGRS-nd','pm~gm-pmgrs----','m-g[mp]p-m[gm]m-g[rg]s-','[,nsgmpnSndpmgmpmgrs,nsgmpmgrs-]',
 'gmpnS-n~SnSG~RS-','gmpn.gmpn.gmpn'].map((s,i)=>{
  line(s,mt(i*7),0,.8+.02*i);
  perc('i-----i---i---',mt(i*7),0,1.1,KI,7,.006);
  i&1&&line('cc',mt(i*7+6),0,.7);
  ev(bT(i*7)-.03,'q-7',.22,1,0);
  // the flute shadows the string in the later cycles, a little behind
  if(i>3&&i<8)line(['p---m-----g~m-.','m---p---m---s-.','S-----n-d-p---.','g---p-S---n~S-.'][i-4],mt(i*7+.12),0,.3+.04*i,10,.02);
  perc(['t-t-n-d-n-d-n-','t-tkn-d-nkd-n-','tktkn-d-n-dkn[kk]','t-t-n-dgn-d-nk','tktkn-d[kk]n-d-n-','t-tkn-dgnkd-nk','[tktkkknkdkgknkdknkgkdkkxdknk]','tktknkdgnkdkn[kk]','Dkkn-Dkkn-Dkkn'][i],mt(i*7),0,.6+.03*i,TA,3,.008)});
// rock: the colony. 17 bars of 4/4; riff in unison with the fuzz bass, kit, tabla in keherwa, tambourine
for(let b=0;b<17;b++){const f=mt(63+b*4),
  r=['s-sgm-gmp-mgm,ns-','s-sgm-pnS-ndp-m-'][b>>1&1&&b<16?1:0].slice(b&1?8:0,b&1?17:8),
  so=['S---n~S--','[GRSn]d-p-m~g','p-m~gm-[gmpn]','S-[nSnd]p-m-','G~R-S-n~S-','[nSGR]S-n-d~p','m-[pmgm]p-[gmpn]','S-n-[dpmg]r-s-'][b&7];
  line(b>7&&b<16?so:b==16?'^S-.^S-.[Sndp]':r,f,0,.8);
  line(b==16?'s-.s-.ss':b>11&&b&1?'p-pm-g,ns':r,f,0,.9,5,.012);
  perc(b==16?'D-kD-k[Dkkk]':(b&3)==3?'Dgnkn[kxkk]D[kk]':b&4?'D-gnk[nk]xdn'.slice(0,8):'Dgnknxdn',f,0,.5,TA,3,.01);
  if(b>11&&b<16)perc('--c---c-',f,0,.4,KI,4,.012);
  perc(['B-r-Z-rKB-r-Z-r-','B-r-Z-rKB-rKZ-rs','B-r-Z-rKB-r-Z-r-','B-rKZ-r-BsrsZSTt'][b&3],u=>f(u/2),0,b?.8:.6,KI,4,.011);
  jang(b==16?'D--D--DU':['D-du-udu','D-dum-du'][b&1],f,0,.5);
  if(b>3&&b<16)['.s.s.s.s','.p.p.p.p','.g.g.s.s','.n.n.p.p'].slice(b&1?2:0,b&1?4:2).map(o=>line(o,f,0,.22,6,.012));
  if(b>7&&b<16)line(['s---m---','p-----g-','m---p---','n---p--.','S---n---','p---m~g-','m---p---','n---S--.'][b&7],f,0,b>11?.5:.3,10,.02);
  if(!b)perc('C',f,0,.7,KI,4,0)}
// fills: the toms come round the kit in the last bar before each new stretch of the order and the jhala
[143,159,175,207,223,239].map(b=>perc('S-TTS-Tt',u=>bT(b+2+u/4),0,.8,KI,4,.012));
// a roll that swells into a downbeat: sixteen strokes over the two beats before beat b
const roll=b=>{for(let i=0;i<16;i++)perc(i%4==3&&i>8?'T':'S',u=>bT(b-2+i/8),0,.12+.05*i,KI,4,.006)};
[131,163,195,227,251].map(roll);
// order: 16 bars, the tempo climbs; alankar runs over a pedal that keeps moving
{const AS=',n s g m p n S G M'.split(' '),DS='M G R S n d p m g r s ,n'.split(' ');
for(let b=0;b<16;b++){const f=mt(131+b*4);let s='[';
  // merukhand-style runs: groups of four climbing the ascent, then falling by the descent
  if(b&2)for(let i=0;i<4;i++)s+=(b&1?DS:AS).slice(i+(b>>2)+(b&1?b>>3:0),i+(b>>2)+(b&1?b>>3:0)+4).join('');
  else s=['s-sgm-gm','p-mgm,ns-','S-Sn~S-dp','m-pm~g-rs','g-mp-n~S-','G~R-Sn-dp','n-S-[GRSn]d-','p-[mgmp]m~g-s'][b&1|b>>2&2|b>>1&4];
  line(s,f,0,.82+.01*b);
  line(['s-sSs-gm','p-pPp-,ns','s-gm-p-n','S-n-p-mg'][b&1|b>>2&2],f,0,.9,5,.012);
  perc(b>14?'Dkn.Dkn.':['Dgnknxdn','DgnkDkdn','D[kk]nkDgdn','[Dkgk]nk[nkxk]dn'][b&1|b>>2&2],f,0,.45,TA,3,.01);
  perc(['B-r-Z-rKB-rKZ-r-','B-rsZ-rKB-rKZ-rs','BorKZ-r-B-rKZsr-','B-rKZ-rKB-r-ZsTt'][b&3],u=>f(u/2),0,.85,KI,4,.01);
  jang(['D-dudmdu','DudumUdu'][b&1],f,0,.5);
  ['.s.sS.s.','.p.pP.p.','.g.gS.s.','.n.nP.p.'].slice(b&1?2:0,b&1?4:2).map(o=>line(o,f,0,.22,6,.012));
  if(!(b&2))line(['s---g---','m---p--.','S---n---','p---S--.'][b&1|b>>2&2],f,0,.5,10,.02);
  if(!(b&7))perc('C',f,0,.7,KI,4,0)}}
// jhala: melody notes struck against the chikari, the line climbing bar by bar to the high Ma; then a tihai
for(let b=0;b<15;b++){const f=mt(195+b*4),n='sgmpmpnSnSGSGMGM'[b],m='sgmpnSGM'[b>>1],h=u=>f(u/2),e=b>13;
  line(e?'[Sndp]mgs.[Sndp]mgs.[Sndp]mg':b==13?'[,nsgmpnSGMGSndpmg]':(b&2?n+'c'+m+'c'+n+'ccc':n+'ccc'+m+'cc'+n+'cc'+m+'c').repeat(2).slice(0,16),e||b==13?f:h,0,.85+.015*b,0,.005);
  line(e?'s--s-.s--s-.s--s':'sSsSsSsS',f,0,.95,5,.01);
  perc(e?'D-kkn.D-kkn.D-kk':'[DkgkDknk]'.repeat(2),f,0,.5,TA,3,.008);
  perc(e?'K-S-SSK-S---K-S-SSK-S---K-S-SSTt':['BrZrBrZKBrZrBKZr','BrZrBKZrBrZKBsZS'][b&1],h,0,.9,KI,4,.009);
  jang(e?'D--D--D--D--D--U':'DuduDudu',f,0,.55);
  if(!e){perc('j-jjj-jjj-jjj-jj',h,0,.35,KI,4,.008);line('ssspppspspppsp'[b]+'------.',f,0,.5+.03*b,11,.03);
    ['.s.sS.s.','.p.pP.p.'].map(o=>line(o,f,0,.2,6,.01))}
  if(b>7&&!e)perc('--c---c-',f,0,.5,KI,4,.012);
  if(!(b&3))perc('C',f,0,.75,KI,4,0)}
for(let b=8;b<14;b++)line(['s---m---','p---n--.'][b&1],mt(195+b*4),0,.45,10,.02);
// the boil: the last Sa, then everything comes apart: toms roll off, tape runs backwards, the bass slides down
perc('C',fr(TB,1),0,1,KI,4,0);
line('^s',fr(TB,1),0,1);
ev(TB,'b',1,1,5,[[.5,.5,2.5]]);
for(let t=TB+.3;t<TB+14;t+=.08+rn()*(t-TB)*.11)perc('TtSKTj'[rn()*6|0],fr(t,1),0,.75-(t-TB)*.04,KI,4,0);
for(let t=TB+2.5,i=0;t<TK+2;t+=1.3+rn(),i++)line('SndpmgGRSnmp'[i%12],fr(t,1),0,1,8);
perc('g--g-u---g',fr(TB+9,.6),0,.7,TA,3,.02);
for(let i=0;i<40;i++)perc('j',fr(TB+4+i*.09+i*i*.004,1),0,.5-i*.01,KI,4,.01);
// coda: what is left of the alap, and the low Sa it began on
line('m~g-m---.g~r-s---.',fr(TK+3,.55),0,.85);
line(',n-s--g~m~g-r-s-----.',fr(TK+10.6,.5),0,.8);
line('p-m~g-m--.',fr(TK+16,.45),0,.6);
// each phrase of the coda is led in by the string played backwards; the chikari shimmers after the first note
[TK+3,TK+10.6,TK+16].map(t=>line('m',fr(t,1),0,.5,8));
line('.c.c..c',fr(12.6,.4),0,.5);
// the drum beats slowly under the one drop that is left, and fades
for(let i=0;i<6;i++)perc('g',fr(TK+21+i*1.4,1),0,.5-.07*i,TA,3,.02);
// the flute answers what is left of the string
line('p---m~g---.',fr(TK+6.2,.5),0,.45,10,.03);
line('g---r-s-----.',fr(TK+13.6,.5),0,.4,10,.03);
line(',s--------',fr(TK+19.84,.5),0,.9);
line('g~r-s------.',fr(TK+7.2,.55),0,1.4,11,.03);
line('s-----------.',fr(TK+20.3,.5),0,1.6,11,.03);
line('s--------.',fr(TK+20.9,.5),0,.3,10,.03);
for(let i=0;i<15;i++)ev(TK+20+i*.1,'q'+(i-3),.45,1,7);
// the room: the projector is switched on and off, the drops plip, the upper glass clinks down, the oil bubbles
ev(.02,'ke',.5,.6,12);ev(TE+2.5,'ke',.4,.5,12);
[TD,TC+.3*(TO-TC),TC+.62*(TO-TC)].map((t,i)=>ev(t,'pl',i?.5:.9,i?1.2:1,12));
ev(TG+.96*(TC-TG),'z',.25,1.9,12);
for(let t=TB-3;t<TK+3;t+=.03+rn()*.25*(1+Math.abs(t-TB-8)/6))ev(t,'pl',.12+.2*rn(),.4+1.3*rn(),12);
// a cymbal played backwards swells into the colony, the order and the mandala (the tape turned over)
[TC,TO,TM].map(t=>ev(t-2.4,'Cr',.5,1,4));
ev(TK+19.8,'pl',.5,.8,12);ev(TK+29.6,'pl',.6,1.3,12);
line('m',fr(TG-.05,1),0,.7,8);
// the three strokes of each tihai, for the hand on the dish
[56,58.5,61,127,128.5,251,254,257].map(b=>H[8].push([bT(b),1]));
E.sort((a,b)=>a[0]-b[0]);
const HH=H.map(h=>h.sort((a,b)=>a[0]-b[0]).flat());
function setup(A,base){
  const SR=A.sampleRate,BU={},TU={},TAU=6.2832,{sin,exp,max,abs}=Math;
  sd=9;
  let bag=[];const BAGS=[],keep=n=>(bag.push(n),n),
  G=(v,...to)=>{const g=A.createGain();g.gain.value=v;to.map(n=>g.connect(n));return g},
  F=(ty,f,q,db,...to)=>{const b=A.createBiquadFilter();b.type=ty;b.frequency.value=f;b.Q.value=q;b.gain.value=db;to.map(n=>b.connect(n));return b},
  PN=(p,...to)=>{const n=A.createStereoPanner();n.pan.value=p;to.map(x=>n.connect(x));return n},
  WS=(f,...to)=>{const w=A.createWaveShaper(),c=new Float32Array(2049);for(let i=0;i<2049;i++)c[i]=f(i/1024-1);w.curve=c;to.map(x=>w.connect(x));return w},
  DL=(t,...to)=>{const d=A.createDelay(1);d.delayTime.value=t;to.map(x=>d.connect(x));return d},
  mk=(k,d,tu=1)=>{const n=d.length,b=A.createBuffer(1,n,SR);for(let i=1;i<2e3;i++)d[n-i]*=i/2e3;b.copyToChannel(d,0);BU[k]=b;TU[k]=tu},
  buf=(dur,f)=>{const n=SR*dur|0,o=new Float32Array(n);for(let i=0;i<n;i++)o[i]=f(i/SR);return o},
  nz=()=>rn()*2-1,
  // plucked string with a jawari bridge. The string wraps onto the curved bridge as it swings toward it, so the
  // loop gets shorter the further it swings; normalised by the envelope, so the buzz lasts as long as the note.
  ks=(f,dur,br,q,pos,a,L,o)=>{
    const n=SR*dur|0,N=SR/f|0,d=new Float32Array(N),rho=exp(-L/f),D=N*q;
    o=o||new Float32Array(n);
    let lp=0,mx=0,env=1e-9,pv=0,i=0,y=0,dc=0;
    for(let i=0;i<N;i++)lp+=(nz()-lp)*br,d[i]=lp;
    for(let i=N-1,k=N*pos|0;i>=k;i--)d[i]-=d[i-k];
    for(let i=0;i<N;i++)mx=max(mx,abs(d[i]));
    for(let s=0;s<n;s++){
      const dl=D*max(0,y/env),j=dl|0;let a0=i+j,a1;a0-=a0<N?0:N;a1=a0+1;a1-=a1<N?0:N;
      const x=d[a0]+(d[a1]-d[a0])*(dl-j);
      y=(x+(pv-x)*a)*rho;dc+=(y-dc)*3e-4;y-=dc;
      env=max(abs(y),env*.9997);
      d[i]=y;pv=x;if(++i==N)i=0;o[s]+=y/mx}
    o.tu=f*(N+a)/SR;return o},
  Z=Array(40).fill(0),
  add=(t,f,a,d)=>a.reduce((s,x,k)=>s+x*sin(TAU*f*(k+1)*t)*exp(-t*d[k]),0);
  let z=0;const hp=()=>{const x=nz(),y=x-z;z+=(x-z)*.25;return y},
  met=t=>[263,400,421,474,587,845].reduce((s,f)=>s+(sin(TAU*f*13.1*t)>0?1:-1),0)/6;
  // sitar: one buffer per scale note from the low Sa to the high Pa; the same reversed for the tape passage
  for(let n=-7;n<12;n++){const d=ks(294*R(n),3,.5,.012,.12,.05,.05);mk('q'+n,d,d.tu);mk('v'+n,d.slice(0,SR*1.4).map((x,i)=>x*Math.min(1,(SR*1.4-i)/4e3)).reverse(),d.tu)}
  {const d=ks(588,1.6,.6,.012,.1,.03,.05);mk('c',d,d.tu)}
  // tanpura: Pa, Sa, Sa (a hair apart), low Sa. Soft pluck in the middle, the jawari opens the tone afterwards
  [110.25,147,147.25,73.5].map((f,i)=>{const d=ks(f,6,.12,.022,.42,.02,.03);mk('t'+i,d,d.tu)});
  {const d=ks(73.5,2.6,.2,.002,.2,.3,.4);mk('b',d,d.tu)}
  // tabla: dayan tuned to Sa (harmonic partials, as the loaded skin gives), bayan with the wrist bend played on the rate
  mk('na',buf(.7,t=>add(t,294,[.12,1,.6,.25,.2],[8,6,7,10,12])*.5+nz()*exp(-t*600)*.4));
  mk('ti',buf(.8,t=>add(t,294,[.9,.5,.15],[5,7,9])*.5+nz()*exp(-t*800)*.2));
  mk('tu',buf(1,t=>add(t,294,[1,.15,.05],[3.5,5,8])*.6));
  mk('te',buf(.15,t=>hp()*exp(-t*90)*.5+sin(TAU*705*t)*exp(-t*120)*.3));
  mk('ge',buf(1.2,t=>(sin(TAU*86*t)+.3*sin(TAU*172*t))*exp(-t*4.5)*(1-exp(-t*400))*.9+nz()*exp(-t*300)*.15));
  mk('ke',buf(.15,t=>(nz()*.4+sin(TAU*140*t))*exp(-t*70)*.6));
  // kit, as a mono overhead and a blanket in the kick would give it
  mk('K',buf(.5,t=>sin(TAU*(52*t+1.3*(1-exp(-t*45))))*exp(-t*9)+nz()*exp(-t*250)*.25));
  mk('S',buf(.4,t=>(sin(TAU*190*t)*.5+sin(TAU*331*t)*.3)*exp(-t*26)+hp()*exp(-t*17)*.45));
  mk('h',buf(.12,t=>(hp()*.6+met(t)*.4)*exp(-t*55)));
  mk('o',buf(.5,t=>(hp()*.5+met(t)*.5)*exp(-t*9)));
  mk('r',buf(1.2,t=>met(t*.71)*exp(-t*3.5)*.5+sin(TAU*5230*t)*exp(-t*14)*.3+hp()*exp(-t*40)*.3));
  mk('C',buf(2.5,t=>(met(t*.63)*.5+hp()*.6)*exp(-t*1.7)*(1-.5*exp(-t*30))));
  mk('Cr',BU.C.getChannelData(0).slice(0,SR*2.4|0).reverse());
  mk('T',buf(.6,t=>sin(TAU*(105*t+1.6*(1-exp(-t*25))))*exp(-t*7)+nz()*exp(-t*200)*.2));
  mk('j',buf(.3,t=>hp()*(exp(-t*30)+.6*exp(-(((t-.07)*70)**2)))*.5));
  // twelve-string course: a plain bright string, no jawari
  {const d=ks(147,2.5,.7,0,.18,.1,.3);mk('g',d,d.tu)}
  // tape flute: a breathy loop, one second
  mk('f',buf(1,t=>(sin(TAU*588*(t+15e-5*sin(TAU*5*t)))+.35*sin(TAU*1176*t)+.1*sin(TAU*1764*t))*.4*(1+.1*sin(TAU*5*t))+hp()*.025));
  // manjira: two small cymbals a few hertz apart
  mk('z',buf(1.6,t=>(sin(TAU*2637*t)+.7*sin(TAU*2649*t)+.4*sin(TAU*6120*t)*exp(-t*6))*exp(-t*3.2)*.3));
  // a drop into liquid: a short rising chirp over a duller one; pitched down and scattered it is the boiling
  mk('pl',buf(.25,t=>sin(TAU*(520*t+2600*t*t))*exp(-t*38)*.7+sin(TAU*(260*t+900*t*t))*exp(-t*22)*.4));
  // hand claps: three people, not quite together
  mk('cp',buf(.25,t=>hp()*(exp(-t*60)+.8*exp(-(((t-.012)*300)**2))+.7*exp(-(((t-.027)*300)**2)))*.6));
  // combo organ: one second, loops exactly (147 Hz, 6 Hz vibrato)
  mk('o2',buf(1,t=>add(t+2e-4*sin(TAU*6*t),147,[1,.8,.5,.4,0,.25,0,.15],Z)*.3));
  // wordless voices: harmonics under three formants, each loop exactly one second long
  [[147,700,1150,2600,5],[294,850,1250,2900,6],[441,400,850,2500,5]].map(([f,a,b,c,v],i)=>{
    const h=[];for(let k=1;k*f<4500;k++)h.push((exp(-(((k*f-a)/120)**2))+.5*exp(-(((k*f-b)/140)**2))+.2*exp(-(((k*f-c)/200)**2))+.02)/k**.5);
    mk('x'+i,buf(1,t=>add(t+2e-4*sin(TAU*v*t)+1e-5*sin(TAU*t),f,h,Z)*.25))});
  // ---------- the desk ----------
  const out=A.createDynamicsCompressor();out.threshold.value=-12;out.ratio.value=3;out.attack.value=.02;out.release.value=.3;
  out.connect(G(1.1,A.destination));
  const tape=WS(x=>Math.tanh(x*1.3)/1.3,out),
  // through-zero flanger on the whole mix: a fixed head and one that sweeps across it
  mix=G(1),fx=DL(.006,tape),sw=DL(.006),fw=G(0,tape);
  mix.connect(fx);mix.connect(sw);sw.connect(fw);
  // automation: value at the start, then (time, value) pairs joined by straight lines
  // (when the show is started part-way, after a seek, what lies in the past is squeezed onto time zero)
  const at=t=>Math.max(0,base+t),au=(p,v,...a)=>{p.setValueAtTime(v,at(0));for(let i=0;i<a.length;i+=2)p.linearRampToValueAtTime(a[i+1],at(a[i]))};
  // one pass at the end of the rock section, then from the last bars of the jhala all through the boil
  {const a=[TO-8,.006,TO-4,.0005,TO,.011,TO+1,.006,TM+15,.006];for(let t=TM+17.6,i=0;t<TK+6;t+=2.6,i++)a.push(t,i&1?.0115:.0006);au(sw.delayTime,.006,...a)}
  au(fw.gain,0,TO-8.5,0,TO-7,.8,TO,.8,TO+1,0,TM+15,0,TB,.9,TK,.9,TK+6,0);
  // tape wow
  {const o=A.createOscillator();o.frequency.value=.55;o.connect(G(25e-5,fx.delayTime,sw.delayTime));o.start()}
  // plate
  const cv=A.createConvolver(),ir=A.createBuffer(2,SR*2.6,SR);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);let l=0;for(let i=0;i<d.length;i++){const t=i/SR;l+=(nz()-l)*(.75*exp(-t*1.1)+.05);d[i]=l*exp(-t*2.6)*(1-exp(-t*90))}}
  cv.buffer=ir;cv.connect(G(.5,mix));
  // spring tank for the guitar and the kit: every echo of the coil arrives as a short downward chirp
  const sp=A.createConvolver(),si=A.createBuffer(1,SR*1.2,SR),sq=si.getChannelData(0);
  for(let k=0;k<9;k++)for(let i=0,n=SR*.03;i<n;i++){const t=i/SR;sq[SR*.037*(k+1)+i|0]+=sin(TAU*(3200*t-45e3*t*t))*exp(-k*.5)*(1-i/n)*(k&1?-1:1)}
  sp.buffer=si;sp.connect(G(.35,mix));
  const rv=F('highpass',250,.5,0,cv),
  // tape echo: saturating feedback through a dull head
  ed=DL(.33),efb=G(.38,ed),eo=F('lowpass',2300,.5,0,F('highpass',280,.5,0,WS(x=>Math.tanh(x*2)/2,efb,G(.55,mix),G(.3,rv))));
  ed.connect(eo);
  au(efb.gain,.38,TB+1,.38,TB+7,.9,TB+12,.9,TK,.35);
  // sympathetic strings: eight combs tuned to the raga, driven by the sitar
  const tf=F('lowpass',3500,.5,0,G(.5,mix),G(.25,rv)),tin=G(.012);
  [147,165.375,176.4,196,220.5,245,264.6,294].map(f=>{const d=DL(1/f,tf);tin.connect(d);d.connect(G(.972,d))});
  const so=globalThis.SOLO,
  // buses: 0 sitar, 1/2 tanpura, 3 tabla, 4 kit, 5 fuzz bass, 6 pads, 7 swarmandal and manjira, 8 backwards sitar,
  // 9 twelve-string, 10 flute, 11 voice, 12 the room (switch, drops, bubbling); bus 6 also takes organ stabs
  bus=[
   WS(x=>Math.tanh(x*3)/1.5,F('highpass',140,.7,0,F('peaking',600,1,5,F('peaking',2400,1.5,2,F('lowpass',7500,.5,0,PN(.45,G(.72,mix),G(.15,rv),G(.2,ed)),tin))))),
   F('highpass',60,.7,0,PN(-.7,G(1.05,mix),G(.25,rv))),F('highpass',60,.7,0,PN(.7,G(1.05,mix),G(.25,rv))),
   PN(-.5,G(.8,mix),G(.1,rv)),
   WS(x=>Math.tanh(x*1.5),F('lowpass',9500,.5,0,PN(-.25,G(.56,mix),G(.06,rv),G(.05,sp)))),
   F('highpass',50,.7,0,WS(x=>Math.tanh(x*14+.25)-.245,F('lowpass',1500,1.2,0,F('lowpass',2500,.5,0,PN(.1,G(.18,mix),G(.03,rv)))))),
   F('lowpass',2400,.6,0,PN(.5,G(.4,mix),G(.15,rv),G(.1,sp))),PN(0,G(.9,rv),G(.5,mix)),PN(.5,G(.6,mix),G(.5,ed),G(.3,rv)),
   F('highpass',180,.7,0,WS(x=>Math.tanh(x*2.5)/1.6,F('peaking',3200,1,4,PN(-.6,G(.3,mix),G(.08,rv),G(.16,sp))))),
   F('lowpass',3000,.5,0,PN(.15,G(.3,mix),G(.3,rv),G(.15,ed))),
   F('lowpass',3500,.5,0,PN(-.1,G(.35,mix),G(.5,rv))),
   F('bandpass',900,.6,0,PN(.2,G(.5,mix),G(.25,rv)))
  ].map((n,i)=>G(so==null||so==i?1:0,n));
  // pads: looping voices behind a slow tremolo. Combo organ (Sa, Pa, high Sa) swelling from the end of the rock
  // section through the jhala; the wordless choir only at the mandala
  [['o2',1,'o2',1.5,'o2',2,.45,.5,TO-8,0,TO,.1,TM,.16,TB-1,.34,TB+1,.3,TB+9,0],
   ['x0',1,'x1',1,'x2',1,-.35,.45,TM-4,0,TM+6,.3,TB-2,.6,TB+3,.5,TB+12,0]].map(([a,b,c,d,e,f,pan,lv,...v])=>{
    const g=G(0,F('lowpass',2600,.6,0,PN(pan,G(so==null||so==6?lv:0,mix,G(.4,rv))))),lf=A.createOscillator();
    au(lf.frequency,5.3,TM,5.3,TB,7.2);lf.connect(G(.04,g.gain));lf.start();
    au(g.gain,0,...v);
    [a,b,c,d,e,f].map((k,i,m)=>{if(i&1)return;const s=A.createBufferSource();s.buffer=BU[k];s.loop=1;au(s.playbackRate,m[i+1]*TU[k],TB+1,m[i+1]*TU[k],TB+11,m[i+1]*TU[k]*.6);s.connect(g);s.start(at(v[0]));s.stop(at(TB+13))})});
  // tape hiss
  // tape hiss; the projector's fan and the hum of its transformer; the hiss of steam while it boils
  {const s=A.createBufferSource(),b=A.createBuffer(1,SR*2,SR),d=b.getChannelData(0),st=G(0,mix),fan=G(0,mix);
   for(let i=0;i<d.length;i++)d[i]=nz();
   s.buffer=b;s.loop=1;s.connect(F('highpass',1800,.5,0,G(.0022,mix)));s.connect(F('highpass',3500,.5,0,st));s.connect(F('lowpass',240,.5,0,fan));s.start();
   au(st.gain,0,TB-2,0,TB+4,.03,TK,.015,TK+7,0);
   au(fan.gain,0,.05,0,1.5,.008,TE+2.5,.008,TE+4,0);
   const h=A.createOscillator();h.frequency.value=100;h.connect(fan);h.start()}
  let p=0;
  function sched(b){
    bag=[];
    if(b>5&&BAGS[b-6]){BAGS[b-6].map(n=>n.disconnect());BAGS[b-6]=0}
    BAGS[b]=bag;
    for(;p<E.length&&E[p][0]<(b+1)*BAR;p++){
      const [t,k,g,r,o,gl,st]=E[p];
      if(t<b*BAR-.01)continue;
      const s=keep(A.createBufferSource()),v=keep(G(g,bus[o])),w=base+Math.max(0,t),q=r*TU[k];
      s.buffer=BU[k];s.playbackRate.value=q;s.connect(v);s.start(w);
      // looped voices (flute, singer) swell in instead of starting hard
      if(k=='f'||k=='x1'||k=='o2')s.loop=1,v.gain.setValueAtTime(0,w),v.gain.setTargetAtTime(g,w,.07);
      gl.map(([dt,x,tc])=>s.playbackRate.setTargetAtTime(q*x,w+dt,tc));
      if(st)v.gain.setTargetAtTime(0,base+st,.03),s.stop(base+st+.25)}}
  sched.out=out;return sched}
function live(A,from=0){const base=A.currentTime+.15-from,sched=setup(A,base);let b=Math.ceil(from/BAR-.001);
  const tick=()=>{while(b<BARS&&base+b*BAR<A.currentTime+1.2)sched(b++)};tick();const iv=setInterval(tick,100);
  return{base,stop(){clearInterval(iv);sched.out.disconnect()}}}
function render(){const SR=44100,A=new OfflineAudioContext(2,SR*LEN|0,SR),sched=setup(A,0);sched(0);
  for(let b=1;b<BARS;b++)A.suspend(((b*BAR-.5)*SR/128|0)*128/SR).then(()=>{sched(b);A.resume()});
  return A.startRendering()}
return{live,render,BAR,BARS,LEN,T,H:HH,bt}})();
