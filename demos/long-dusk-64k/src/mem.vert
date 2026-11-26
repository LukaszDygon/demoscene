layout(location=0)in vec3 aP;layout(location=1)in vec3 aC;layout(location=2)in vec4 aU;out vec3 w,cl;out vec4 uv;
void main(){w=aP;cl=aC;uv=aU;gl_Position=VP*vec4(aP,1);}
