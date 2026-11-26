in vec2 v;out vec4 o;uniform sampler2D uS;uniform vec3 uD;
void main(){vec2 u=v*.5+.5;vec3 c=vec3(0);for(int i=-4;i<5;i++){vec3 s=texture(uS,u+uD.xy*float(i)).rgb;float l=dot(s,vec3(.3,.6,.1));c+=s*mix(1.,smoothstep(.5,2.5,l),uD.z)*exp(-float(i*i)*.18);}o=vec4(c*.235,1);}
