// convection cells when the lamp runs too hot: the Swift-Hohenberg equation settles into Benard hexagons. 128^2
void main(){
  vec2 e=vec2(1./128.,0),p=(uv-.5)*2.1;
  float c=texture(uL,uv).r,
  a=texture(uL,uv-e).r+texture(uL,uv+e).r+texture(uL,uv-e.yx).r+texture(uL,uv+e.yx).r,
  b=texture(uL,uv-e.xx).r+texture(uL,uv+e.xx).r+texture(uL,uv+vec2(e.x,-e.x)).r+texture(uL,uv-vec2(e.x,-e.x)).r,
  f=texture(uL,uv-2.*e).r+texture(uL,uv+2.*e).r+texture(uL,uv-2.*e.yx).r+texture(uL,uv+2.*e.yx).r;
  // (1 + s lap)^2 with the 13-point biharmonic; s sets the cell size to about 7 texels
  c+=.012*((BEP-1.)*c-2.86*(a-4.*c)-2.04*(20.*c-8.*a+2.*b+f)+1.3*c*c-c*c*c)+1e-3*(h1(uv*128.+fract(TM)*77.)-.5);
  o=vec4(clamp(c,-2.,2.)*smoothstep(.97,.9,length(p)));
}
