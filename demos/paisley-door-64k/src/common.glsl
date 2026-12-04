#version 300 es
precision highp float;
// Every chapter draws four ink plates (rgb = inks 0..2, a = key line) for the print pass.
uniform vec2 uR, uO, uF[14], uQ[5];    // panel resolution and origin; figure joints in screen space
uniform float uT, uB, uD;       // song time; boil seed (changes every 1/12 s); wipe side
uniform vec4 uK[6], uG, uP, uW, uJ; // chapter keys; figure (size, colour, facing, halo); petal (x,y,rot,size); wipe; bird (x,y,wing,size)
out vec4 O;
#define PI 3.14159265
float gx, gw, gl;               // pixel size in scene units, brush pressure, figure line width

float h2(vec2 p) { vec3 q = fract(p.xyx * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float ns(vec2 p) {
  vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f);
  return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + 1.), f.x), f.y);
}
mat2 rt(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
// two turned octaves, so the lattice of the value noise never shows
float fb(vec2 p) { return .6 * ns(rt(.6) * p) + .4 * ns(rt(1.9) * p * 2.3 + 7.); }
// the boil: a new hand wobble on every held drawing
vec2 bo(vec2 p, float a) { return p + a * (vec2(ns(p * 9. + uB * 7.3), ns(p * 9. - uB * 5.1 + 40.)) - .5); }
// fill and stroke coverage of a distance
float fl(float d) { return clamp(.5 - d / gx, 0., 1.); }
float st(float d, float w) { return fl(abs(d) - w * gw); }
float sg(vec2 p, vec2 a, vec2 b) { p -= a; b -= a; return length(p - b * clamp(dot(p, b) / dot(b, b), 0., 1.)); }
float uc(vec2 p, vec2 a, vec2 b, float r, float s) { p -= a; b -= a; float h = clamp(dot(p, b) / dot(b, b), 0., 1.); return length(p - b * h) - mix(r, s, h); }
// antialiased square wave, w = pixel footprint in units of x
float bw(float x, float w) { return clamp(.5 + (.25 - abs(fract(x) - .5)) / max(w, 1e-4), 0., 1.); }
float bx(vec2 p, vec2 b) { p = abs(p) - b; return length(max(p, 0.)) + min(max(p.x, p.y), 0.); }
// halftone screen fixed to the paper, v = tone, a = screen angle
float ht(float v, float a) {
  vec2 q = rt(a) * gl_FragCoord.xy * 100. / uR.y;
  return clamp(.5 + (sqrt(v) * .76 - length(fract(q) - .5)) * uR.y / 100., 0., 1.);
}
// petal: a teardrop from its root at 0 to its tip at (0,1)
float pe(vec2 p) { p.x += .25 * p.y * (1. - p.y); return uc(p, vec2(0, .1), vec2(0, .62), .03, .3) * .9; }
// paisley (boteh): round belly at 0, the tail curls over
float pz(vec2 p) {
  p = rt(.95 * clamp(length(p) - .2, 0., 2.)) * p;
  return uc(p, vec2(0), vec2(0, 1.55), .5, .02) * .7;
}
// an open hand: wrist at 0, fingers toward +y
float hnd(vec2 p) {
  float d = min(bx(p - vec2(0, .3), vec2(.17, .17)) - .09, bx(p + vec2(0, 2.9), vec2(.13, 3)));
  for (float i = 0.; i < 4.; i++) d = min(d, sg(p, vec2(i * .13 - .2, .5), vec2(i * .2 - .3, .98 - .09 * abs(i - 1.5))) - .06);
  return min(d, sg(p, vec2(.24, .25), vec2(.52, .52)) - .065);
}
// a tree by folding: every fork mirrors, turns and shrinks the plane. q comes back at the twig ends
float tree(vec2 p, float sw, float id, out vec2 q, out float s) {
  float d = 1e3; s = 1.;
  for (float i = 0.; i < 6.; i++) {
    d = min(d, uc(p, vec2(0), vec2(0, 1), .13, .085) * s);
    p.y -= 1.; p.x = abs(p.x + .08 * sin(id + i * 2.)) ;
    p = rt(.52 + .14 * sin(id * 3. + i * 1.7) + sw * (.5 + .3 * i)) * p * 1.42; s /= 1.42;
  }
  q = p;
  return d;
}
// wipe between two chapters: negative inside the incoming one
float wp(vec2 p) {
  float t = floor(uW.x);
  p -= uW.zw;
  return t == 1. ? bx(p, uW.y * vec2(fract(uW.x), 1)) :
         t == 2. ? length(p) - uW.y * (1. + .03 * sin(atan(p.y, p.x) * 7. + uB)) :
         t == 3. ? pz(rt(-.6) * p / uW.y + vec2(0, .5)) * uW.y : 1.;
}
// every chapter starts the same way: where am I, which side of the wipe, how wide is a pixel, how hard does the brush press
vec2 pre() {
  vec2 p = (gl_FragCoord.xy - uO - .5 * uR) / uR.y;
  if (uD * wp(p) > 0.) discard;
  gx = 1. / uR.y; gw = .7 + .6 * ns(p * 6. + uB);
  return p;
}
void brd(inout vec4 l, vec2 p);
// the free petal, ink 0 (and the bird)
void ptl(inout vec4 l, vec2 p) {
  brd(l, p);
  if (uP.w > 0.) {
    // where it has just been
    for (int i = 0; i < 5; i++) l = mix(l, vec4(1, 0, 0, 0), fl(length(p - uQ[i]) - uP.w * (.13 - .022 * float(i))));
    float d = pe(rt(uP.z) * (bo(p, .004) - uP.xy) / uP.w + vec2(0, .5)) * uP.w;
    l = mix(l, vec4(1, 0, 0, 0), fl(d));
    l.a = max(l.a, st(d, max(.03 * uP.w, gx)));
  }
}
void pt(inout vec4 l, float d, vec4 c) { l = mix(l, c, fl(d)); l.a = max(l.a, st(d, gl)); }
// a bird that comes along from the wood: drawn facing +x, mirrored by the sign of its size
void brd(inout vec4 l, vec2 p) {
  float s = abs(uJ.w), d, e, f, g, h;
  if (s <= 0. || length(p - uJ.xy) > s * 1.6) return;
  vec2 a = (bo(p, .02 * s) - uJ.xy) / s; a.x *= sign(uJ.w);
  gl = max(.035 * s, gx * .9);
  d = pe(vec2(-a.y, a.x + .5)) * s;                                         // body
  e = uc(a, vec2(-.4, .02), vec2(-.95, .2), .07, .03) * s;                   // tail
  f = (length(a - vec2(.4, .2)) - .17) * s;                                 // head
  g = uc(a, vec2(.52, .22), vec2(.8, .17), .06, .005) * s;                  // beak
  h = pe(rt(uJ.z + 2.5) * (a - vec2(.15, .08)) / .85) * .85 * s;            // wing
  l *= 1. - fl(min(min(d, e), min(f, min(g, h))) - .04 * s);
  pt(l, e, vec4(0, 0, 1, 0)); pt(l, d, vec4(0, 0, 1, 0)); pt(l, g, vec4(0, 1, 0, 0)); pt(l, f, vec4(0, 0, 1, 0));
  pt(l, h, vec4(1, .9, 0, 0)); pt(l, (length(a - vec2(.45, .24)) - .035) * s, vec4(0, 0, 0, 1));
}
// the traveller: hat, scarf, flared trousers; joints come from JS on twos
void fig(inout vec4 l, vec2 p) {
  float s = uG.x, c = uG.y, f = uG.z;
  vec2 hp = uF[0], nk = uF[1], hd = uF[2], up = normalize(hd - nk), sd = vec2(up.y, -up.x) * f;
  if (s <= 0. || length(p - mix(hp, nk, .6)) > s * 1.1) return;
  p = bo(p, .014 * s);
  gl = max(.011 * s, gx * .9);
  float dS = min(uc(p, nk, uF[11], .05 * s, .042 * s), min(uc(p, uF[11], uF[12], .042 * s, .036 * s), uc(p, uF[12], uF[13], .036 * s, .022 * s))),
        dA = min(uc(p, nk, uF[3], .034 * s, .028 * s), uc(p, uF[3], uF[4], .028 * s, .036 * s)),
        dB = min(uc(p, nk, uF[5], .034 * s, .028 * s), uc(p, uF[5], uF[6], .028 * s, .036 * s)),
        dL = min(uc(p, hp, uF[7], .058 * s, .046 * s), uc(p, uF[7], uF[8], .044 * s, .08 * s)),
        dM = min(uc(p, hp, uF[9], .058 * s, .046 * s), uc(p, uF[9], uF[10], .044 * s, .08 * s)),
        dT = uc(p, hp, nk, .068 * s, .082 * s),
        dH = min(length(p - hd) - .09 * s, length(p - hd - sd * .09 * s + up * .01 * s) - .024 * s),
        dC = uc(p, hd + up * .05 * s, hd + up * .15 * s, .09 * s, .06 * s),
        dR = min(sg(p, hd + up * .06 * s, hd + up * .025 * s + sd * .21 * s), sg(p, hd + up * .06 * s, hd + up * .015 * s - sd * .18 * s)) - .022 * s;
  vec2 a = normalize(uF[8] - uF[7]), b = normalize(uF[10] - uF[9]);
  float dX = sg(p, uF[8] + a * .06 * s, uF[8] + a * .06 * s + vec2(-a.y, a.x) * f * .07 * s) - .032 * s,
        dY = sg(p, uF[10] + b * .06 * s, uF[10] + b * .06 * s + vec2(-b.y, b.x) * f * .07 * s) - .032 * s;
  // paper halo keeps the figure findable on any pattern
  l *= 1. - fl(min(min(min(dS, dA), min(dB, dL)), min(min(dM, dT), min(min(dH, dC), min(dR, min(dX, dY))))) - .035 * s * uG.w);
  vec4 k = vec4(0, 0, 0, 1), w = vec4(0),
       g = vec4(0, 0, 0, ht(.34, .5)), e = vec4(0, 0, 0, ht(.16, .5)),
       sh = c > .4 ? vec4(1, 0, 0, 0) : w,
       tr = c > .7 ? vec4(0, 0, 1, 0) : g,
       hc = c > .4 ? vec4(0, 1, 0, 0) : e;
  pt(l, dS, step(.5, fract(length(p - nk) / s * 5.)) * (c > .1 ? vec4(1, 0, 0, 0) : g) + (c > .1 ? vec4(0, .9, 0, 0) : w));
  pt(l, dA, sh); pt(l, dX, k); pt(l, dL, tr);
  pt(l, dT, sh + (c > .4 ? vec4(0, .9, 0, 0) * step(.5, fract(dot(p - hp, normalize(nk - hp)) / s * 8.)) : w));
  pt(l, dY, k); pt(l, dM, tr);
  pt(l, uc(p, hd - sd * .07 * s, hd - sd * .1 * s - up * .17 * s, .06 * s, .03 * s), c > .7 ? vec4(.9, 1, 0, 0) : g);   // hair
  pt(l, dH, c > .7 ? vec4(ht(.2, 1.1), 0, 0, 0) : w); pt(l, dC, hc); pt(l, dR, hc);
  l = mix(l, c > .4 ? vec4(1, 0, 0, 0) : k, fl(max(dC, abs(dot(p - hd, up) - .085 * s) - .018 * s)));   // hat band
  pt(l, dB, sh);
  // a flower picked in the garden, worn in the hat
  a = p - hd - up * .17 * s - sd * .04 * s;
  if (c > .25) { pt(l, length(a) - .04 * s - .014 * s * cos(5. * atan(a.y, a.x)), vec4(1, 0, 0, 0)); pt(l, length(a) - .014 * s, vec4(0, 1, 0, 0)); }
  pt(l, length(p - uF[4]) - .036 * s, w); pt(l, length(p - uF[6]) - .036 * s, w);
}
