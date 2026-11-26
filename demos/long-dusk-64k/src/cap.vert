layout(location=0)in vec2 aP;layout(location=1)in vec4 a0;layout(location=2)in vec4 a1;layout(location=3)in vec4 a2;
out vec3 w,nr,cl;out vec2 sp;out float mt;
void main(){vec3 p0=a0.xyz,ax=a1.xyz-p0,n;float L=max(length(ax),1e-4),s=aP.x;vec3 u=ax/L,e=normalize(cross(u,abs(u.y)<.9?vec3(0,1,0):vec3(1,0,0))),rd=cos(aP.y)*e+sin(aP.y)*cross(u,e);
 if(s<0.){float f=(s+1.)*1.5708;n=-u*cos(f)+rd*sin(f);w=p0+n*a0.w;}
 else if(s>1.){float f=(s-1.)*1.5708;n=u*sin(f)+rd*cos(f);w=a1.xyz+n*a1.w;}
 else{n=normalize(rd+u*(a0.w-a1.w)/L);w=p0+ax*s+rd*mix(a0.w,a1.w,s);}
 nr=n;cl=a2.rgb;mt=a2.w;sp=vec2(clamp(s,0.,1.),aP.y);gl_Position=VP*vec4(w,1);}
