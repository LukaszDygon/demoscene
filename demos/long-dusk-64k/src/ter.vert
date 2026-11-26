layout(location=0)in vec2 aP;out vec3 w;
void main(){vec2 q=CAM.xz+1900.*aP*(.05+.95*aP*aP);w=vec3(q.x,H(q),q.y);gl_Position=VP*vec4(w,1);}
