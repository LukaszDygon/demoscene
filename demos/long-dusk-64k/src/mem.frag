in vec3 w,cl;in vec4 uv;out vec4 o;
void main(){vec3 n=normalize(cross(dFdx(w),dFdy(w)));if(dot(n,CAM-w)<0.)n=-n;
 float sp=smoothstep(.6,.85,n2(uv.xy*vec2(11.,6.))),vn=smoothstep(.85,1.,abs(sin(uv.x*25.)));
 vec3 c=LIT(w,n,cl*(1.-.5*vn),uv.z,1.)+GLO*uv.w*(sp*1.6*(1.+g[33].y*(exp(-fract((T-.349)/.6977)*5.)*2.-.6))+.12+vn*.3);o=vec4(FOG(c,w),.4);}
