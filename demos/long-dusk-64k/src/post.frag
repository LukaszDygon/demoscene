in vec2 v;out vec4 o;uniform sampler2D uS,uB,uW;uniform vec3 uL;
void main(){vec2 u=v*.5+.5;vec3 c=texture(uS,u).rgb+texture(uB,u).rgb*.1+texture(uW,u).rgb*.16;
 vec2 q=u,dl=(uL.xy-u)/28.;vec3 gr=vec3(0);for(int i=0;i<28;i++){q+=dl;gr+=texture(uB,q).rgb*(1.-float(i)/28.);}c+=gr*uL.z/28.;
 c*=g[3].w;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);
 c=pow(clamp(c,0.,1.),vec3(.4545));c=c*vec3(1.,.97,1.03)+vec3(.006,.002,.012);
 c*=1.-.3*dot(v*vec2(.7,1.),v*vec2(.7,1.));
 float f=g[1].w;vec2 pq=v*vec2(2.39,1.);float r=length(pq),cw=fb2(vec2(atan(pq.y,pq.x)*3.,1./(r+.05)+T*3.))*smoothstep(.0,.6,r);
 c=f>0.?mix(c,vec3(1.,.78,.72)*(.75+.5*cw),clamp(f*(1.2+cw*.8)-cw*.3,0.,1.)):c*(1.+f);
 o=vec4(c+(h12(gl_FragCoord.xy+fract(T*7.)*999.)-.5)/128.,1);}
