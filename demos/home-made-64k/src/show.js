// ---------- the show: caption script, overlay graphics, clock ----------
// The narration is read, not heard: every line sits in the band under the picture, so nothing covers the subject.
const NAR=[
[1,'The suburban home. Four walls, a roof and a lawn. But where does one come from?'],
[6.25,'It begins small. Steel wire is pulled from a coil, cut to length and given a head.'],
[10,'This machine makes 448 nails a minute. One house needs 20,000. None will be seen again.'],
[16.5,'The frame is spruce. Each log is peeled, squared, then sliced into studs.'],
[20,'They are called two-by-fours. They measure 1½ by 3½. Nobody asks why.'],
[24.5,'Each board is scanned, stamped and stacked.'],
[28.5,'On the framing table, studs are set 16 inches apart.'],
[31,'Nail guns fasten them, top and bottom, in under five seconds.'],
[34.5,'Sheathing keeps the frame square. A router cuts an opening, and a window is pressed in.'],
[39.5,'It is now a wall.'],
[42.5,'Four walls are lowered onto a floor, one per beat.'],
[44.5,'Furniture goes in before the roof. It cannot be removed.'],
[46,'Roof trusses follow, two feet apart. The roof is on before the glue is dry.'],
[50.25,'In the paint tunnel, each house receives one of six approved colours.'],
[54,'A door is fitted, then a chimney. The chimney is decorative.'],
[58.5,'The plant completes one house every 13 seconds.'],
[60.6,'A scanner checks each one for defects, and for originality.'],
[62.6,'Those that pass are on the road within the hour.'],
[66.5,'On site, a gantry prints the streets in a single pass.'],
[70.25,'Then come the houses. Each is set on its own lot, facing the street.'],
[74.25,'The lawn is sprayed on.'],
[76.25,'Trees are installed fully grown. Each is rated for one tyre swing.'],
[80,'Cars are delivered last.'],
[82.5,'Finally, the sun is turned down to early evening, and the lights are tested.'],
[87,'The neighbourhood is now ready for its residents. They are made elsewhere.'],
[92.5,'Next time: the garden gnome.'],
[94.4,'No residents were manufactured for this programme.']],
CH=[[6,'THE NAIL'],[16,'THE STUD'],[28,'THE WALL'],[42,'THE HOUSE'],[58,'THE PLANT'],[66,'THE NEIGHBOURHOOD'],[82,'THE EVENING']],
SW=['Reasonable Yellow','Compliant Blue','Neighbourly Salmon','Agreeable Sage','Committee Beige','Resale Grey'],
FT='"Helvetica Neue",Helvetica,Arial,"Segoe UI",system-ui,sans-serif',YL='#f2b705',
F=(p,w=500,i='')=>X.font=`${i} ${w} ${p}px ${FT}`,
ls=v=>X.letterSpacing=v+'px',sh=v=>X.shadowBlur=v,
tx=(s,x,y,c='#fff',a='left')=>{X.textAlign=a;X.fillStyle=c;X.fillText(s,x,y)},
rc=(x,y,w,h,c)=>{X.fillStyle=c;X.fillRect(x,y,w,h)},
// the programme's mark: a little house
logo=(x,y,s,c=YL)=>{X.fillStyle=c;X.beginPath();[[0,0],[.6,-.5],[1.2,0],[1,0],[1,.7],[.2,.7],[.2,0]].map(([a,b])=>X.lineTo(x+a*s,y+b*s));X.fill()},
overlay=t=>{const S=hv.width/1920,e=t>=92;let a,v=.001,i=0;
 X.setTransform(S,0,0,S,0,0);X.clearRect(0,0,1920,1080);X.globalAlpha=1;X.shadowColor='#000c';
 // top bar: the programme, the chapter, and a scale bar one round unit long at the focus distance
 sh(0);logo(60,44,22);F(20,700);ls(5);tx('THE MAKING OF THINGS',100,56);
 if(t>=6&&!e){
  const ppm=864/2/Math.tan(fov/2)/foc;
  for(;v*ppm<110;i++)v*=i%3==1?2.5:2;
  a=v*ppm;rc(1860-a,44,a,4,'#fff');rc(1860-a,34,4,14,'#fff');rc(1856,34,4,14,'#fff');
  F(22,700);ls(2);tx(v<.01?+(v*1e3).toPrecision(1)+' mm':v<1?+(v*100).toPrecision(1)+' cm':v<1e3?+v.toPrecision(1)+' m':+(v/1e3).toPrecision(1)+' km',1840-a,56,'#fff','right');
  CH.map(([b,n],i)=>{const x=560+i*46,c=t<b?'#fff5':t<(CH[i+1]||[92])[0]?YL:'#fff';X.fillStyle=c;
   // the ladder of scales: nail, stud, wall, house, plant, neighbourhood, evening
   i<1?(rc(x+4,38,14,4,c),rc(x+9,38,3,20,c)):i<2?rc(x+7,36,8,22,c):i<3?(rc(x,38,26,20,c),rc(x+9,43,8,8,'#000')):i<4?logo(x+1,48,20,c):
   i<5?(X.beginPath(),[[0,58],[0,46],[9,38],[9,46],[18,38],[18,46],[27,38],[27,58]].map(([p,q])=>X.lineTo(x+p,q)),X.fill()):
   i<6?(logo(x-2,52,10,c),logo(x+13,52,10,c),logo(x+5,42,10,c)):(X.beginPath(),X.arc(x+13,50,8,PI,0),X.fill(),rc(x,54,26,3,c));
   if(c==YL){X.globalAlpha=ss(0,.3,t-b);F(20,700);ls(5);tx(n,896,56);hud&&tx((''+hud).padStart(5,0)+' MADE',920+X.measureText(n).width,56,'#fffa');X.globalAlpha=1}})}
 if(t<6||e){                                  // title card, start screen, end card: type on the left, the house on the right
  a=e?ss(92,93.2,t):1-ss(4.8,5.8,t);
  e&&rc(0,76,1920,864,`rgba(4,12,14,${a*.62})`);
  X.globalAlpha=a;sh(22);F(22,700);ls(8);tx(e?'THAT WAS':'TONIGHT',124,470,YL);
  F(168,800,'italic');ls(-4);tx('HOME,',112,620);tx('MADE',112,770);
  sh(0);rc(124,806,(t<0||e?1:ss(.2,1.8,t))*560,10,YL);
  sh(14);F(30,400);ls(1);tx(e?'A 64k intro. One small file computes':'How a suburb is manufactured,',124,862);tx(e?'every picture and every sound.':'from the nail up.',124,902);
  e||(F(20,700),ls(4),tx('3 BED · 2 BATH · 1 DECORATIVE CHIMNEY',1796,902,'#fffb','right'));
  X.globalAlpha=1;sh(0)}
 // callouts: a dot on the part, a leader line, the label off to one side
 notes.map(([x,y,z,s,al,dx,dy])=>{const p=pj(x,y,z),px=p[0],py=p[1],k=dx>0?1:-1;if(p[2]>0){X.globalAlpha=al;X.strokeStyle='#fff';X.lineWidth=2.5;sh(5);
  X.beginPath();X.moveTo(px,py);X.lineTo(px+dx,py+dy);X.lineTo(px+dx+k*26,py+dy);X.stroke();X.beginPath();X.arc(px,py,6,0,7);X.fillStyle=YL;X.fill();
  F(28,700);ls(1);s.split('|').map((l,i)=>tx(l,px+dx+k*38,py+dy+10+i*36,i?YL:'#fff',k>0?'left':'right'))}});
 // bottom bar: the line being told, and under it whatever the line refers to
 sh(0);X.globalAlpha=1;
 if(t<0){X.globalAlpha=.6+.4*sin(secs*4);X.fillStyle=YL;X.beginPath();X.moveTo(826,984);X.lineTo(826,1030);X.lineTo(866,1007);X.fill();F(32,700);ls(8);tx('CLICK TO PLAY',892,1019,YL);
  X.globalAlpha=.6;F(19,600);ls(3);tx('←  →  CHAPTERS      F  FULL SCREEN',1860,1016,'#fff','right')}
 NAR.map(([b,s],i)=>{const d=t-b,w=s.split(' ').length;a=ss(0,.1,d)*ss(0,.12,min((NAR[i+1]||[99])[0]-.15,b+(w/2.2+2)/BAR)-t);
  if(d>0&&a>0){const L=[];let l='';X.globalAlpha=a;F(36,500);ls(.4);
   s.split(' ').map(w=>{X.measureText(l+w).width>1560?(L.push(l),l=w+' '):l+=w+' '});L.push(l);
   L.map((s,i)=>tx(s.trim(),960,(L.length>1?986:1000)+i*48,'#fff','center'))}});
 a=ss(50.3,50.6,t)*ss(53.7,53.4,t);                 // the six approved colours
 if(a>0){X.globalAlpha=a;F(21,600);ls(.5);HX.map((h,i)=>{rc(246+i*244,1030,22,22,'#'+h.toString(16));tx(SW[i],276+i*244,1048,i?'#fffb':'#fff')})}
 a=ss(82.6,82.9,t)*ss(87,86.7,t);                   // the sun, on a dimmer
 if(a>0){X.globalAlpha=a;F(20,700);ls(5);tx('NOON',730,1048,'#fffb','right');tx('EVENING',1190,1048,'#fffb');rc(750,1038,420,5,'#fff8');rc(742+420*dusk,1024,16,34,YL)}
},
// one frame of the timeline: t in bars (negative: start screen), n wall-clock seconds
scn=(t,n)=>{cnt.fill(0);notes.length=sC=hud=0;m=[1,0,0,0,1,0,0,0,1,0,0,0];wipeX=-1e5;grassX=1e5;bloom=.6;fade=1-ss(95.2,96.4,t);
 t<6?sTitle(n*.3):t<16?sNail(t-6):t<28?sLum(t-16):t<42?sWall(t-28):t<62?sPlant(t):t<66?sShip(t-62):sSite(t);
 eye=eye.map((v,i)=>v+sin(secs*.6+i*2)*foc*.004);
 dome&&E(8,...eye,zf*1.6,zf*1.6,zf*1.6,cBlk,1);
 dfo=CH.reduce((a,[b])=>max(a,1-abs(t-b)/.14),0);expo*=1+dfo*.5;         // each chapter opens with a pull of focus
 draw();overlay(t)},
Q0=location.search,MU=/mute/.test(Q0),FROM=+(/t=([\d.]+)/.exec(Q0)||[0,0])[1],
frame=n=>{requestAnimationFrame(frame);n/=1e3;secs=n%1e3;D.body.style.cursor=on?'none':'';
 let t=on?(MU?n-t0:A.currentTime-song.base)/BAR:-1;
 if(t>97.5)on=0,song&&song.stop(),t=-1;
 scn(t,n);
 // resolution governor: step the render size down while frames come in slow
 const d=n-lt;lt=n;if(on&&d<.2&&(ft+=d,++fc>50)){ft/fc>.022&&rs>.5&&(rs*=.8,RS());ft=fc=0}};
let A,song,go,on=0,t0=0,lt=0,ft=0,fc=0;
go=async b=>{song&&song.stop();if(MU)t0=performance.now()/1e3-b*BAR;else A=A||new AudioContext,await A.resume(),song=SONG.live(A,b*BAR);on=1};
onclick=_=>on||go(FROM);
// left and right arrows step through the chapters
onkeydown=e=>{const t=on?(MU?performance.now()/1e3-t0:A.currentTime-song.base)/BAR:0,c=[0,...CH.map(c=>c[0]),96],i=c.findIndex(b=>b>t+.01);
 e.keyCode==70&&D.documentElement.requestFullscreen();
 e.keyCode==39?on&&c[i]<96&&go(c[i]):e.keyCode==37&&on&&go(c[max(0,i-(t-c[i-1]<1?2:1))])};
onresize=RS;RS();requestAnimationFrame(frame);
/*DBG*/window.__dbg={
 go(t){secs=t*BAR;scn(t,t*BAR);g.finish();return{cnt:cnt.slice(),eye,tgt,foc,W,Hh}},
 ids(cols=96,rows=27){g.bindFramebuffer(g.FRAMEBUFFER,fR);const p=new Float32Array(W*Hh*4);g.readPixels(0,0,W,Hh,g.RGBA,g.FLOAT,p);let s='';
  for(let r=0;r<rows;r++){for(let c=0;c<cols;c++){const x=floor((c+.5)/cols*W),y=floor((1-(r+.5)/rows)*Hh),a=round(p[(y*W+x)*4+3]*32);s+=a>=32?'.':a<=0?' ':'0123456789abcdefghijklmnopqrstuvwxyz'[a-1]}s+='\n'}return s},
 lum(cols=96,rows=27){g.bindFramebuffer(g.FRAMEBUFFER,null);const p=new Uint8Array(W*Hh*4);g.readPixels(0,0,W,Hh,g.RGBA,g.UNSIGNED_BYTE,p);const L=[];let s='',sr=0,sg=0,sb=0;
  for(let i=0;i<p.length;i+=4){L.push(.3*p[i]+.6*p[i+1]+.1*p[i+2]);sr+=p[i];sg+=p[i+1];sb+=p[i+2]}
  for(let r=0;r<rows;r++){for(let c=0;c<cols;c++){const x=floor((c+.5)/cols*W),y=floor((1-(r+.5)/rows)*Hh);s+=' .:-=+*#%@'[min(9,floor(L[y*W+x]/25.6))]}s+='\n'}
  const q=L.slice().sort((a,b)=>a-b),n=q.length;return{map:s,p5:q[n*.05|0]|0,p50:q[n*.5|0]|0,p95:q[n*.95|0]|0,p99:q[n*.99|0]|0,rgb:[sr,sg,sb].map(v=>v/n*4|0)}},
 time(t,n=30){this.go(t);const a=performance.now();for(let i=0;i<n;i++){scn(t,t*BAR);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4))}return(performance.now()-a)/n},
 notes:_=>notes.map(n=>[n[3],...pj(n[0],n[1],n[2]).map(v=>v|0)])
};/*END*/
