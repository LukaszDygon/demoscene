in vec2 v;out vec4 o;
#define SOL vec3(.826,.545,.146)
float ANG(vec3 a,vec3 b){return 2.*asin(min(length(a-b)*.5,1.));}
float RG(vec3 d,vec3 c,float r){return smoothstep(.0013,0.,abs(ANG(d,c)-r));}
vec3 space(vec3 ro,vec3 d){
 float gb=exp(-pow(dot(d,normalize(vec3(.35,.5,-.79))),2.)*16.);
 vec3 c=STAR(d,1.+3.*gb)+GAL(d),L=normalize(-PLC.xyz),oc=ro-PLC.xyz;
 // the red dwarf: point, halo, disk, flares
 vec3 sd=normalize(-ro);float ds=length(ro),ar=1./ds,an=ANG(d,sd),sb=dot(ro,d),sh=sb*sb-dot(ro,ro)+1.;
 float tp=1e9,pb=dot(oc,d),ph=pb*pb-dot(oc,oc)+PLC.w*PLC.w;if(ph>0.&&-pb-sqrt(ph)>0.)tp=-pb-sqrt(ph);
 c+=vec3(1.,.42,.18)*(exp(-pow(an/max(ar,.0016),2.))*min(4.,1.4+ar*900.)+ar*ar*.9/(an*an+ar*ar*.3)*.35);
 if(sh>0.&&-sb-sqrt(sh)<tp){vec3 q=ro+d*(-sb-sqrt(sh));float mu=-dot(q,d);
  c=vec3(2.6,.8,.28)*(.35+.65*sqrt(mu))*(.75+.5*n3(q*28.+T*.05))*(1.-.65*smoothstep(.62,.72,n3(q*3.5)))*7.;}
 else{float hm=length(ro+d*max(-sb,0.))-1.;if(hm>0.&&-sb>0.)c+=vec3(1.,.3,.1)*exp(-hm*9.)*smoothstep(.3,.8,n3(normalize(ro+d*-sb)*7.+T*.15))*6.*step(-sb,tp);}
 // the planet: tidally locked, day side to the star
 float tc=max(-pb,0.),hp=length(oc+d*tc),R=PLC.w;
 if(tp<1e8){vec3 n=normalize(oc+d*tp);float dl=dot(n,L),k=fb3(n*3.5),cl=smoothstep(.52,.75,fb3(n*6.+vec3(T*.01,0,0)));
  vec3 al=mix(vec3(.3,.13,.06),vec3(.035,.018,.05),smoothstep(.45,.55,k)*smoothstep(.9,.2,dl));
  al=mix(al,vec3(.5,.55,.65),smoothstep(-.3,-.6,dl)*smoothstep(.3,.5,k));al=mix(al,vec3(.75,.6,.6),cl);
  c=al*vec3(1.,.36,.13)*2.6*max(dl,0.)+al*.004;
  c+=GLO*1.6*smoothstep(.55,.72,n3(n*70.))*smoothstep(.3,.55,n3(n*10.))*smoothstep(-.45,-.25,dl)*smoothstep(.02,-.08,dl)*(1.-cl);
  c+=vec3(.5,.12,.07)*exp(-abs(dl)*14.)*.4+vec3(.6,.65,1.)*step(.993,h13(floor(n*34.)+floor(T*7.)))*exp(-abs(dl+.05)*20.)*cl*3.;}
 float ah=(hp-R)/(R*.045);if(ah>-.6){vec3 m=normalize(oc+d*tc);float lt=dot(m,L),fs=pow(max(dot(d,L),0.),6.);
  c+=vec3(1.,.4,.24)*exp(-abs(ah))*(smoothstep(-.35,.25,lt)*.9+fs*2.2)*step(0.,-pb)*1.2+vec3(.3,.1,.3)*exp(-abs(ah))*.08;}
 {vec3 Q=vec3(-4.,-1.5,-52.),oq=ro-Q,RN=normalize(vec3(.35,.7,-.6));float qb=dot(oq,d),qh=qb*qb-dot(oq,oq)+2.56,ts=qh>0.?-qb-sqrt(qh):1e9,tr=-dot(oq,RN)/dot(d,RN);
  if(ts>0.&&ts<1e8){vec3 n=normalize(oq+d*ts);c=vec3(.5,.42,.46)*(.8+.3*sin(n.y*22.+n3(n*4.)*3.))*vec3(1.,.36,.13)*2.*max(dot(n,normalize(-Q)),0.)+vec3(1.,.4,.2)*pow(1.-max(dot(n,-d),0.),3.)*.5+.002;}
  vec3 pr=ro+d*tr-Q;float rr=length(pr);if(tr>0.&&tr<ts&&rr>2.4&&rr<4.5){vec3 ps=normalize(-Q-pr);float sb2=dot(pr,ps),sh2=step(sb2*sb2-dot(pr,pr)+2.56,0.)+step(0.,sb2);
   c=mix(c,vec3(.55,.45,.4)*vec3(1.,.36,.13)*2.2*(.6+.4*sin(rr*21.))*min(sh2,1.)*(.4+.6*n2(vec2(rr*40.,0))),.7*smoothstep(2.4,2.55,rr)*smoothstep(4.5,4.3,rr));}}
 vec3 cp=vec3(-9.,2.5,-70.),ct=normalize(cp)*14.;float th=clamp(dot(cp-ro+ct*0.,d),0.,1e4);
 for(int k=0;k<2;k++){vec3 a=cp-ro,b=ct*(k<1?1.:1.3)+vec3(0,float(k)*.8,0);float h=clamp(dot(d*dot(a+b*.5,d)-a,b)/dot(b,b),0.,1.),w=length(a+b*h-d*dot(a+b*h,d));
  c+=(k<1?vec3(.6,.75,1.):vec3(1.,.7,.5))*exp(-w*w/(.0004+h*h*.5))*(1.-h)*(.5+exp(-w*w*4000.))*smoothstep(0.,40.,length(a))*.6;}
 return c+vec3(.85,.9,1.)*RING.y*RG(d,sd,RING.x);}
vec3 surf(vec3 d){vec3 c=SKY(d),s=SD(CAM.x);float e=EL(CAM.x),hv=smoothstep(-.006,.004,d.y),D=smoothstep(-.16,.18,e),ex=EL(CAM.x+d.x*130.*exp(-max(d.y,0.)*5.));
 float vis=1.-.97*smoothstep(-.15,.2,ex);
 float gb=exp(-pow(dot(d,normalize(vec3(.35,.5,-.79))),2.)*16.);
 c+=(STAR(d,1.+3.*gb)+GAL(d)*1.3)*vis*hv;
 if(d.y>0.){vec2 q=d.xz/(d.y+.06);float cl=smoothstep(.5,.85,fb2(q*.7+vec2(T*.012,0)))*(1.-exp(-d.y*25.));
  c=mix(c,SC(e)*.05*(.3+pow(max(dot(d,s),0.),3.))+AMB(e)*.5,cl*.7*D);
  c+=AUR(d)*vis;}
 // our Sun, seen from the night side
 float sa=ANG(d,SOL);c+=vec3(1.,.88,.55)*(smoothstep(.0028,0.,sa)*1.4*RING.w+.0000015/(sa*sa+.00001)*RING.w*RING.w)*vis+vec3(1.,.93,.7)*RING.z*RG(d,SOL,.03)*.8;
 // the star: disk with spots and a soft corona
 vec3 dv=d-s;float an=ANG(d,s),r=length(vec2(length(dv.xz),dv.y/(1.-.3*smoothstep(.12,0.,e))))/.05;
 if(r<1.)c=mix(c,vec3(2.5,.78,.28)*(.4+.6*sqrt(1.-r*r))*(.8+.35*n3((d-s)*70.+T*.03))*(1.-.6*smoothstep(.66,.76,n3((d-s)*28.+5.)))*9.*smoothstep(-.1,.0,e),hv*smoothstep(1.,.96,r));
 c+=vec3(1.,.33,.1)*.018/(an*an*30.+.004)*smoothstep(-.12,.04,e)*hv;
 float lt=g[33].z,sk=smoothstep(.0,.07,fb2(vec2(atan(d.z,d.x)*9.,d.y*30.))*.09-d.y+.01)*smoothstep(-.14,-.02,ex)*smoothstep(.12,.0,ex)*hv;
 c=mix(c,vec3(.03,.012,.02)+vec3(.5,.55,1.)*exp(-lt*6.)*.25+SC(e)*.03,sk*.85);
 if(lt<3.){vec2 hd=vec2(cos(g[33].w),sin(g[33].w));float az=dot(normalize(d.xz),hd),ao=d.x*hd.y-d.z*hd.x,fl=exp(-lt*8.)*(.6+.4*sin(lt*70.))+exp(-lt*2.5)*.15;
  c+=vec3(.55,.6,1.)*fl*exp(-max(d.y,0.)*6.)*pow(max(az,0.),16.)*2.5*hv+vec3(.8,.85,1.)*smoothstep(.0025,0.,abs(ao-(n2(vec2(d.y*70.,floor(lt*25.)))-.5)*.016))*step(d.y,.06)*step(lt,.3)*step(0.,az)*6.*hv;}
 // sibling planet: a crescent lit by the same red sun
 vec3 pd=normalize(vec3(.25,.42,-.87)),u=normalize(cross(pd,vec3(0,1,0))),w=cross(u,pd);vec2 q=vec2(dot(d,u),dot(d,w))/.085;float qq=dot(q,q);
 if(qq<1.&&dot(d,pd)>0.){vec3 n=q.x*u+q.y*w-pd*sqrt(1.-qq);
  c=mix(c*.2,vec3(.55,.42,.45)*(.8+.4*sin(q.y*14.+n2(q*3.)*4.))*vec3(1.,.36,.13)*1.8*smoothstep(-.05,.3,dot(n,s))+vec3(.003,.003,.006),hv);}
 c+=vec3(.7,.35,.4)*exp(-abs(sqrt(qq)-1.)*30.)*.12*hv*smoothstep(-.3,.6,dot(normalize(q.x*u+q.y*w),s));
 vec2 rq=vec2(q.x*.92+q.y*.39,(q.y*.92-q.x*.39)*3.4);float rr=length(rq);
 if(rr>1.35&&rr<2.2&&(qq>1.||rq.y<0.))c=mix(c,vec3(.5,.4,.38)*vec3(1.,.36,.13)*1.4*(.6+.4*sin(rr*31.)),.55*smoothstep(1.35,1.45,rr)*smoothstep(2.2,2.,rr)*smoothstep(1.62,1.68,abs(rr-.0)+step(rr,1.6)*9.)*hv);
 return c;}
void main(){vec3 d=normalize(CF+CR*v.x+CU*v.y);o=vec4(g[2].w>.5?space(CAM,d):surf(d),0);}
