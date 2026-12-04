// Chapter 3: the paisley sea. Rows of waves whose crests are paisleys with paisleys inside.
// uK[0].x = scroll; uK[1] = boat x,y,tilt,size; uK[2] = splash x,y,radius,strength
#define LN(d,w) l.a=max(l.a,st(d,w))
#define FL(d,v) l=mix(l,v,fl(d))
const float W = .0026;
vec4 sel(float i) { i = mod(i, 5.); return i < 1. ? vec4(0, 0, 1, 0) : i < 2. ? vec4(1, 0, 1, 0) : i < 3. ? vec4(1, 0, 0, 0) : i < 4. ? vec4(0, 1, 0, 0) : vec4(0, 1, 1, 0); }
// one ornamented paisley: unit coordinates a, size s, colour index i
void pai(inout vec4 l, vec2 a, float s, float i) {
  float d = pz(a) * s, e, c;
  if (d > .02) return;
  FL(d - .008, vec4(0));
  FL(d, sel(i)); LN(d, W);
  c = d + .075 * s;
  e = length(vec2(d + .037 * s, (fract(atan(a.y, a.x) * 2.8648) - .5) * .35 * s * length(a))) - .016 * s;
  FL(e, vec4(0));
  FL(c, sel(i + 1.)); LN(c, W * .6);
  for (int j = 0; j < 2; j++) {
    a = rt(2.6) * (a - vec2(.05, .16)) / .5; a.x = -a.x; s *= .5; i += 2.;
    d = max(pz(a) * s, c);
    FL(d, sel(i)); LN(d, W * .7);
    c = max(c, d + .09 * s);
    FL(c, sel(i + 1.));
  }
  FL(length(a) * s - .2 * s, vec4(0, 0, 0, 1));
}
void main() {
  vec2 p = pre();
  vec2 q = bo(p, .004), a, b;
  float d, e, s, y, x, t = uT;
  // sky: a halftone fountain, and scroll clouds
  vec4 l = vec4(0, ht(clamp((q.y - .1) * 1.7, 0., .8), .26), 0, 0);
  a = q; a.x += uK[0].x * .02; a.x = (fract(a.x / .8 + .5 * step(.34, a.y)) - .5) * .8; a.y = mod(a.y - .2, .28) - .1;
  d = min(length(a) - .07, min(length(a - vec2(.09, -.02)) - .05, length(a + vec2(.085, .025)) - .045));
  d = max(d, -a.y - .035);
  if (q.y > .17) {
    FL(d, vec4(0)); LN(d, W); l.a = max(l.a, st(d + .022, W * .6) * step(-.02, a.y)); l.a = max(l.a, st(d + .042, W * .5) * step(0., a.y));
    // every cloud ends in a curl
    a -= vec2(.15, -.02); e = length(a);
    l.a = max(l.a, st(abs(fract(log(e) * 1.3 - atan(a.y, a.x) / 6.283) - .5) * e / 1.3, W * .6) * step(e, .045));
  }
  // once, a great wave stands up behind everything and goes by
  a = q - vec2(1.7 - uK[0].z * 3.4, .02);
  pai(l, rt(1.75) * a / .5, .5, 2.);
  // an island slides by on the horizon
  a = q - vec2(1.4 - mod(uK[0].x * .06 + .9, 2.8), .13);
  d = tree(a / .045 + vec2(0, .2), .04 * sin(t), 3., b, e) * .045;
  y = (length(b) - .9) * e * .045;
  d = min(d, max(length(a * vec2(.3, 1)) - .03, -a.y - .01));
  FL(min(d, y) - .004, vec4(0)); FL(d, vec4(1, .9, 0, 0)); FL(y, vec4(0, 1, 1, 0)); LN(min(d, y), W * .7);
  for (float i = 0.; i < 6.; i++) {
    s = .045 + .028 * i;
    y = .12 - .095 * i - .01 * i * i + .012 * sin(t * 1.4 + i * 1.3) * (1. + i * .5);
    x = q.x + uK[0].x * s + i * .37;
    e = y + s * .22 * sin(x / s * 2.4166 + 1.9) ;
    // band
    d = q.y - e;
    FL(d - .006, vec4(0)); FL(d, sel(i)); LN(d, W);
    if (d < -.02) l.a = max(l.a, st(sin((d + .3 * s * sin(x / s * 2.4166)) / s * 16.) * s / 16., W * .5) * step(-.9 * s, d));
    // crest
    a = vec2((fract(x / s / 2.6) - .5) * 2.6 * s, q.y - y - .34 * s);
    pai(l, rt(1.75) * a / s, s, i + floor(x / s / 2.6));
    if (i == 0.) {
      // a striped serpent arches through the far water
      a = q - vec2(.3 - uK[0].x * .02, y); x = a.x * 9. - t * 1.6;
      d = abs(a.y - .05 * sin(x) + .015) - .016 * smoothstep(0., .25, a.x + .52) * smoothstep(0., .03, .34 - a.x);
      d = min(d, length(a - vec2(.345, .05 * sin(3.105 - t * 1.6) - .012)) - .027);
      FL(d - .005, vec4(0)); FL(d, vec4(0, 1, 0, 0) + vec4(1, 0, 0, 0) * step(.5, fract(x * .8))); LN(d, W);
      FL(length(a - vec2(.352, .05 * sin(3.105 - t * 1.6) - .006)) - .006, vec4(0, 0, 0, 1));
    }
    if (i == 1.) for (float j = 0.; j < 2.; j++) {
      // fish leap between the rows
      x = fract(t * .21 + j * .47); e = floor(t * .21 + j * .47);
      a = q - vec2(mix(-.7, .6, h2(vec2(e, j))) + x * .34, y + .17 * sin(x * 3.14) - .02);
      pai(l, rt(-1.3 + 2.4 * x) * a / .045 * vec2(-1, 1), .045, e + j);
    }
    if (i == 2.) {
      // splash, the boat, and whoever rides it
      if (uK[2].w > 0.) {
        // a crown of drops thrown up and outward
        a = q - uK[2].xy; a.y *= 1.3;
        e = atan(a.x, a.y); d = floor(e / .5236 + .5);
        e -= d * .5236;
        a = length(a) * vec2(sin(e), cos(e)); a.y -= uK[2].z * (.7 + .5 * h2(vec2(d, 2)));
        d = pe(a / .07 * vec2(1, -1) + vec2(0, .5)) * .07;
        FL(d - .006, vec4(0, 0, 1, 0)); FL(d, vec4(0)); LN(d, W);
      }
      if (uK[1].w > 0.) pai(l, rt(1.75 + uK[1].z) * (q - uK[1].xy) / uK[1].w, uK[1].w, 3.);
      fig(l, p); ptl(l, p);
    }
  }
  O = l;
}
