// Chapter 1 and 7: the room. uK[0] = camera x,y,zoom, colour; uK[1] = door drawn, door open, petal attached, window open;
// uK[2] = pendulum, second hand, attention, bloom; uK[3] = pattern pouring out
#define LN(d,w) l.a=max(l.a,st(d,w))
#define FL(d,v) l=mix(l,v,fl(d))
void main() {
  vec2 p = pre();
  float z = uK[0].z, c = uK[0].w, d, e, o, W = .0021, B = uK[2].w, pour = uK[3].x;
  vec2 q = p / z + uK[0].xy, a, b;
  gx = 1. / uR.y / z;
  gw = .65 + .7 * ns(q * 6. + uB);
  q += c * .007 * sin(q.yx * vec2(8, 6) + uT * vec2(.9, .7));   // the straight room relaxes into curves
  q = bo(q, .0022 + .003 * c);
  vec4 l = vec4(0), k = vec4(0, 0, 0, 1), w = vec4(0), I0 = vec4(1, 0, 0, 0), I1 = vec4(0, 1, 0, 0), I2 = vec4(0, 0, 1, 0), v;
  // wall: hairline stripes, or wallpaper once the colour is home
  if (c > 0.) {
    l = I1 * .92;
    a = q / vec2(.15, .19); a.x -= pour; a.y += floor(a.x) * .5 + .12 * sin(a.x * 2. + uT) * min(pour, 1.);
    b = (fract(a) - .5) * vec2(.15, .19);
    o = h2(floor(a));
    d = pz(rt(o * 6.3 + pour * 2.) * b / .042 + vec2(0, .35)) * .042;
    FL(d, I0); LN(d, W * .7); FL(d + .011, I1 + I0 * ht(.5, .3)); FL(d + .02, I2);
    // and a small flower between every two
    b = vec2(fract(a.x) - .5, fract(a.y + .5) - .5) * vec2(.15, .19); e = atan(b.y, b.x) + pour * 3.;
    d = length(b) - .018 - .007 * cos(e * 5.); FL(d, vec4(0)); LN(d, W * .6); FL(length(b) - .007, I0);
  } else LN(abs(fract(q.x / .074) - .5) * .074, W * .3);
  LN(q.y - .44, W); LN(q.y - .457, W * .6);
  if (c > 0. && q.y < .44) d = .44 - .028 * abs(sin(q.x * 28.)) - q.y, FL(d, I0), LN(d, W * .7);   // a frieze
  if (q.y > .44) l = mix(w, I2 * ht(.3, 1.2), c), LN(q.y - .44, W);
  // floor boards run to a vanishing point
  if (q.y < -.3) {
    l = mix(vec4(0, 0, 0, ht(.07, .9)), I2, c);
    d = .1 - q.y;
    LN((abs(fract(q.x / d / .3) - .5)) * .3 * d, W * .7);
    if (c > 0.) l.r = max(l.r, ht(.25 + .2 * sin(q.x / d * 21.), .3) * step(.5, fract(q.x / d / .6)));
    // light from the open window lies across the boards
    a = vec2(q.x - .5 - (q.y + .3) * .9, q.y + .4);
    l.g = max(l.g, uK[1].w * ht(.6, .3) * fl(bx(a, vec2(.11, .1))));
    a = vec2(q.x - .12 + (q.y + .44) * .6, q.y + .44);
    d = bx(a, vec2(.3, .028)); e = step(.5, fract(a.x * 9.));
    FL(d, mix(vec4(0, 0, 0, ht(.16 + .14 * e, .5)), e > 0. ? I0 : I1, c)); LN(d, W); LN(d + .007, W * .5);
  }
  LN(q.y + .3, W * 1.2);
  if (q.y > -.3) LN(q.y + .272, W * .6);
  // window
  a = q - vec2(.44, .15);
  d = bx(a, vec2(.17, .21));
  if (d < .04) {
    v = w;
    e = a.y + .13 - .06 * abs(fract(a.x * 7. + .3) - .5) - .05 * step(.5, h2(vec2(floor(a.x * 7. + .3), 3)));
    v = mix(v, vec4(0, 0, 0, ht(.2, .3)), fl(e));
    v.a = max(v.a, st(e, W * .7));
    b = vec2(a.x * 34. + a.y * 11., a.y * 6.);
    b.y += uB * .83 + 7. * h2(vec2(floor(b.x), 1));
    if (h2(floor(b)) > .5) v.a = max(v.a, fl(abs(fract(b.x) - .5) / 34. - .0009) * step(fract(b.y), .55));
    if (pour > 0.) {   // the pattern leaves through the window
      b = a * 9. - vec2(pour * 3., 0); b.y += floor(b.x) * .37 - .35 * b.x;
      e = pz(rt(h2(floor(b)) * 6.3) * (fract(b) - .5) * 3.2 + vec2(0, .35)) / 28.;
      v = mix(v, I0, fl(e) * min(pour, 1.)); v = mix(v, I1, fl(e + .008) * min(pour, 1.)); v.a = max(v.a, st(e, W * .6) * min(pour, 1.));
    }
    FL(d, v);
    LN(d, W * 1.3); LN(d - .014, W * .9);
    e = (1. - uK[1].w) * .158 + .012;
    b = vec2(abs(a.x) - .17 + e * .5, a.y);
    o = bx(b, vec2(e * .5, .2));
    if (uK[1].w > 0.) FL(o, mix(w, I0, c * step(.5, uK[1].w)));
    LN(o, W); LN(o + .011, W * .5);
    l.a = max(l.a, st(a.y, W) * step(abs(b.x), e * .5));
  }
  // a radiator under the window
  a = q - vec2(.44, -.19);
  d = bx(a, vec2(.15, .075)); o = abs(fract(a.x * 20.) - .5) / 20.;
  FL(d, mix(w, I2 + I0 * ht(.3, 1.), c)); LN(d, W);
  if (d < 0.) LN(o, W * .7);
  LN(sg(vec2(abs(a.x) - .13, a.y), vec2(0, -.075), vec2(0, -.11)), W);
  // sill, pot, flower
  a = q - vec2(.44, -.073);
  d = bx(a, vec2(.2, .011)); FL(d, w); LN(d, W);
  a = q - vec2(.54, -.034);
  d = max(abs(a.x) - .024 - a.y * .3, abs(a.y) - .027);
  FL(d, mix(vec4(0, 0, 0, ht(.3, .5)), I0, c)); LN(d, W);
  d = bx(a - vec2(0, .027), vec2(.036, .005)); FL(d, w); LN(d, W);
  b = mix(vec2(.592, .072), vec2(.548, .15), B);   // the head hangs, until it blooms
  a = mix(vec2(.553, .09), vec2(.543, .08), B);
  d = min(sg(q, vec2(.54, -.002), a), sg(q, a, b));
  LN(d, W * 1.2);
  d = pe(rt(-1.2) * (q - vec2(.542, .025)) / .05) * .05;
  FL(d, mix(w, I2 + I1, c)); LN(d, W * .8);
  d = pe(rt(.9) * (q - vec2(.545, .045)) / .04) * .04;
  FL(d, mix(w, I2 + I1, c)); LN(d, W * .8);
  e = mix(.036, .085, B);
  for (int i = 0; i < 9; i++) {
    float n = B > 0. ? 9. : 5., j = float(i);
    if (j >= n) break;
    d = pe(rt(mix(4., 0., B) + j * 6.283 / n) * (q - b) / e) * e;
    if (i > 0 || uK[1].z > 0. || B > 0.) FL(d, B > 0. ? (i % 2 > 0 ? I1 + I0 * .9 : I0) : i > 0 ? w : I0), LN(d, W * .8);
  }
  d = length(q - b) - e * .3; FL(d, mix(vec4(0, 0, 0, ht(.3, .5)), I1, c)); LN(d, W * .8);
  // a few restless strokes around the one coloured petal: the invitation
  a = q - b - vec2(sin(4.), cos(4.)) * .018; e = length(a);
  l.r = max(l.r, uK[2].z * st(abs(fract(atan(a.y, a.x) * 1.4324 + .37 * uB) - .5) * e / 1.4324, W) * step(.034, e) * step(e, .05 + .012 * sin(uB * 2.4)));
  // a picture: a low sun over a hill
  a = q - vec2(-.37, .22);
  d = bx(a, vec2(.055, .07));
  FL(d, w); LN(d, W); LN(d + .011, W * .6);
  e = max(a.y + .012 - .02 * cos(a.x * 28.), d + .011);
  FL(e, mix(vec4(0, 0, 0, ht(.25, .5)), I2, c)); LN(e, W * .6);
  e = max(length(a - vec2(.015, .03)) - .013, d + .011); FL(e, mix(w, I1 + I0 * .9, c)); LN(e, W * .6);
  // a shelf of books
  a = q - vec2(.77, .17);
  d = bx(a + vec2(0, .055), vec2(.105, .005)); FL(d, w); LN(d, W);
  e = floor(a.x / .021); o = h2(vec2(e, 9));
  d = bx(vec2((fract(a.x / .021) - .5) * .021, a.y + .02 - .02 * o), vec2(.0085, .03 + .02 * o));
  if (abs(a.x) < .095) { FL(d, mix(vec4(0, 0, 0, ht(.1 + .3 * o, .5)), o < .35 ? I0 : o < .7 ? I2 : I1 + I0, c)); LN(d, W * .7); l.a = max(l.a, st(a.y + .03 * o, W) * step(d, -.002)); }
  // a table, a cup, and the one line in the grey room that is not straight
  a = q - vec2(.23, -.292);
  d = bx(a, vec2(.055, .006)); FL(d, mix(w, I0, c)); LN(d, W);
  LN(sg(vec2(abs(a.x), a.y), vec2(.046, -.006), vec2(.04, -.094)), W);
  d = max(abs(a.x + .01) - .013 + a.y * .12, abs(a.y - .02) - .013); FL(d, w); LN(d, W * .8);
  l.a = max(l.a, st(length(a - vec2(.007, .021)) - .007, W * .6) * step(.004, a.x));
  l.a = max(l.a, st(a.x + .01 - .005 * sin(a.y * 110. + uB * .7), W * .5) * step(.042, a.y) * step(a.y, .085 + .012 * sin(uB)));
  // pendulum clock
  a = q - vec2(-.2, .14);
  d = bx(a, vec2(.055, .2));
  FL(d, mix(w, I2, c)); LN(d, W * 1.3);
  d = bx(a + vec2(0, .07), vec2(.036, .105)); FL(d, mix(vec4(0, 0, 0, ht(.12, .5)), I1 * .9, c)); LN(d, W * .7);
  b = a - vec2(0, .13); e = length(b);
  FL(e - .042, w); LN(e - .042, W);
  l.a = max(l.a, st(abs(fract(atan(b.x, b.y) * 1.9099) - .5) * e / 1.9099, W * .45) * step(.031, e) * step(e, .038));
  LN(sg(b, vec2(0), vec2(.015, .013)), W * .9); LN(sg(b, vec2(0), vec2(-.011, .026)), W * .7);
  LN(sg(b, vec2(0), .033 * vec2(sin(uK[2].y), cos(uK[2].y))), W * .35);
  b = a - vec2(0, .03); o = uK[2].x;
  a = b - .15 * vec2(sin(o), -cos(o));
  LN(sg(b, vec2(0), .15 * vec2(sin(o), -cos(o))), W * .6);
  FL(length(a) - .018, mix(vec4(0, 0, 0, ht(.4, .5)), I0, c)); LN(length(a) - .018, W);
  // hanging lamp
  a = q - vec2(.03, .5); a = rt(.12 * c * sin(uT * 2.)) * a;
  LN(sg(a, vec2(0), vec2(0, -.13)), W * .6);
  a.y += .155;
  d = max(abs(a.x) - .05 - a.y * .9, abs(a.y) - .025);
  FL(d, mix(vec4(0, 0, 0, ht(.2, .5)), I0, c)); LN(d, W);
  // the door that should not be there: it spreads from where the petal touched the wall
  o = uK[1].x;
  if (o > 0.) {
    a = q - vec2(-.62, -.03);
    d = bx(a, vec2(.12, .27));
    e = fl(length(q - vec2(-.535, -.04)) - o * .62) ;
    float dd = uK[1].y;
    vec4 m = l;
    FL(d, mix(w, I0, c)); LN(d, W * 1.4); LN(d - .012, W * .7);
    b = a; b.x = (a.x + .12) / (1. - dd) - .12;
    if (b.x < .12) {
      l.a = max(l.a, st(b.x - .12, W * 1.4) * step(d, 0.));
      d = bx(b - vec2(0, .135), vec2(.082, .1)); FL(d, mix(w, I1, c)); LN(d, W * .8);
      d = bx(b + vec2(0, .125), vec2(.082, .11)); FL(d, mix(w, I1, c)); LN(d, W * .8);
      d = length(b - vec2(.097, .012)) - .009; FL(d, w); LN(d, W * .8);
      d = min(length(b - vec2(.097, -.022)) - .0055, bx(b - vec2(.097, -.03), vec2(.0024, .007)));
      FL(d - .001, I0);
    } else if (bx(a, vec2(.12, .27)) < 0.) l = k;
    l = mix(m, l, e);
  }
  // a cat asleep on the rug, its tail not quite
  a = q - vec2(-.07, -.425);
  b = vec2(.04, .012 + .03 * c);
  d = min(length(a * vec2(1, 1.5)) - .042, length(a - b) - .021);
  d = min(d, min(sg(vec2(abs(a.x - .04) - .012, a.y - b.y + .012), vec2(0, .028), vec2(.004, .042)) - .005, sg(a, vec2(-.04, -.005), vec2(-.075, .012 * sin(uB * .7))) - .006));
  FL(d, mix(vec4(0, 0, 0, ht(.35, .5)), I0 + I1 * step(.5, fract(a.x * 40.)), c)); LN(d, W);
  LN(sg(a - b, vec2(-.007, 0), vec2(.007, 0)), W * .5);
  // chair
  d = bx(q - vec2(.07, -.318), vec2(.062, .007)); FL(d, mix(w, I0, c)); LN(d, W);
  LN(sg(q, vec2(.016, -.326), vec2(.011, -.386)), W * 1.1); LN(sg(q, vec2(.124, -.326), vec2(.13, -.386)), W * 1.1);
  LN(sg(q, vec2(.012, -.31), vec2(-.002, -.1)), W * 1.1); LN(sg(q, vec2(.02, -.31), vec2(.007, -.1)), W * 1.1);
  LN(sg(q, vec2(-.006, -.1), vec2(.012, -.1)), W * 1.2);
  gx = 1. / uR.y;
  fig(l, p); ptl(l, p);
  O = l;
}
