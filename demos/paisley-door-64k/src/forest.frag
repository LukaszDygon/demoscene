// Chapter 4: the bubble wood. Three depths of branching trees; Apollonian bubbles drift up between them.
// uK[0] = scroll, sway
#define LN(d,w) l.a=max(l.a,st(d,w))
#define FL(d,v) l=mix(l,v,fl(d))
// Apollonian gasket in the unit disc, by folding into one sixth and inverting out of the gaps:
// x = distance to the nearest circle, y = how deep that circle is nested
vec2 gask(vec2 p) {
  float s = 1., n = 0., th, k;
  for (int i = 0; i < 9; i++) {
    th = abs(mod(atan(p.y, p.x) + 1.0472, 2.0944) - 1.0472); p = length(p) * vec2(cos(th), sin(th));
    k = dot(p, p);
    if (k > 1. || length(p - vec2(.5359, 0)) < .4641) break;
    if (k < .0718) p *= .0718 / k, s *= .0718 / k;
    else { vec2 v = p - vec2(1, 1.732); k = 3. / dot(v, v); p = vec2(1, 1.732) + v * k; s *= k; }
    n++;
  }
  return vec2(min(abs(length(p - vec2(.5359, 0)) - .4641), abs(1. - length(p))) / s, n);
}
void main() {
  vec2 p = pre();
  vec2 q = bo(p, .004), a, b;
  float d, e, s, id, u, W = .0027, t = uT, sw = uK[0].y;
  vec4 K = vec4(0, 0, 0, 1), I0 = vec4(1, 0, 0, 0), I1 = vec4(0, 1, 0, 0), I2 = vec4(0, 0, 1, 0),
  // dusk: a halftone glow low in the sky
  l = vec4(0, ht(clamp(.55 - (q.y + .36) * 1.1, 0., .7), .26), 0, 0);
  // a moon, and hills in stripes behind the wood
  a = q - vec2(.5, .3); d = length(a) - .09;
  FL(d - .006, vec4(0)); FL(d, I1 * ht(.5, .3)); LN(d, W); FL(length(a - vec2(.035, .02)) - .07, vec4(0));
  d = q.y + .05 - .09 * sin(q.x * 2.3 + uK[0].x * .15 + 1.) - .03 * sin(q.x * 6.1 + uK[0].x * .4);
  l = mix(l, vec4(0, 0, step(.5, fract(d * 22.)), 0), fl(d)); LN(d, W * .7);
  for (float i = 0.; i < 3.; i++) {
    u = .075 + .055 * i * i;                       // size of this depth of trees
    a = (q - vec2(0, -.3 - .03 * i)) / u; a.x += uK[0].x / u * (.3 + .35 * i) + i * .285;
    e = i < 2. ? 2.3 : 5.2;
    id = floor(a.x / e); a.x = (fract(a.x / e) - .5) * e + .5 * sin(id * 5.);
    d = tree(a, sw * sin(t * .8 + id), id + i * 7., b, s) * u;
    e = (length(b - vec2(0, .5)) - .95) * s * u;   // blossom at every twig end
    if (i < 1.) l = mix(l, vec4(0, 0, ht(.45, .6), 0), fl(min(d, e)));
    else if (i < 2.) {
      FL(d - .005, vec4(0)); FL(d, I2); LN(d, W);
      FL(e - .004, vec4(0)); FL(e, I0); LN(e, W * .7); FL(e + .35 * s * u, I1);
      // the ground the traveller walks on
      d = q.y + .36 + .012 * sin(q.x * 9. + uK[0].x * 9.);
      FL(d - .005, vec4(0)); FL(d, I1 + I2 * ht(.3 - d * 2., .9)); LN(d, W);
      l.a = max(l.a, st(abs(fract((q.x + uK[0].x) * 14. + q.y * 5.) - .5) / 14., W * .6) * step(d, -.02) * step(.6, h2(floor(vec2((q.x + uK[0].x) * 14. + q.y * 5., q.y * 30.)))));
      // leaves let go and come down slowly
      a = vec2(q.x * 5. + uK[0].x * 3. + .5 * sin(t + q.y * 9.), q.y * 4. + t * .35); e = h2(floor(a));
      d = pe(rt(e * 6.3 + t) * (fract(a) - .5) * 5. + vec2(0, .5)) / 22.;
      if (e > .6) { FL(d - .004, vec4(0)); FL(d, e > .8 ? I0 : I1 + I2); LN(d, W * .6); }
      // fireflies
      a = vec2(q.x * 4. + uK[0].x * 2.5, q.y * 4. + .2 * sin(t * .7 + q.x * 3.)); e = h2(floor(a));
      d = length(fract(a) - .5 - .3 * vec2(sin(t * e * 2. + e * 9.), cos(t * 1.3 + e * 7.))) / 4. - .006 * step(.5, sin(uB * .5 + e * 40.));
      if (e > .5) FL(d - .004, vec4(0)), FL(d, I1);
      // mushrooms
      a = vec2(q.x + uK[0].x, q.y + .36); e = floor(a.x / .17); a.x = (fract(a.x / .17) - .5) * .17 + .04 * sin(e * 9.);
      s = .6 + .5 * h2(vec2(e, 4));
      d = sg(a, vec2(0, -.01), vec2(0, .03 * s)) - .006 * s; FL(d, vec4(0)); LN(d, W * .7);
      d = max(length(a - vec2(0, .03 * s)) - .028 * s, .03 * s - a.y);
      FL(d - .004, vec4(0)); FL(d, I0); LN(d, W * .8);
      FL(length(vec2(abs(a.x) - .012 * s, a.y - .043 * s)) - .005 * s, vec4(0));
      // bubbles: each holds a packing of smaller bubbles
      for (float j = 0.; j < 6.; j++) {
        s = .05 + .06 * h2(vec2(j, 1));
        a = vec2(mod(j * .37 + .03 * t * (1. + j * .2) + uK[0].x * .5, 2.2) - 1.1 + .04 * sin(t + j), mod(j * .29 + t * (.03 + .01 * j), 1.3) - .6);
        a = q - a; d = length(a) - s;
        if (d < .02) {
          FL(d - .006, vec4(0)); FL(d, vec4(0));
          b = gask(rt(t * .3 + j) * a / s);
          e = mod(b.y + j, 3.);
          l = mix(l, e < 1. ? I0 : e < 2. ? I1 : I2 * ht(.6, .3), fl(d) * step(.5, b.y));
          l.a = max(l.a, st(b.x * s, W * .6) * fl(d));
          LN(d, W * 1.2);
          FL(length(a + s * vec2(.4, -.45)) - s * .12, vec4(0));
        }
      }
    } else {
      // the nearest trunks pass in silhouette
      FL(min(d, e) - .008, vec4(0)); FL(min(d, e), K); l.b = max(l.b, fl(e + .3 * s * u));
      // something in the dark of the trunk watches the traveller pass
      a -= vec2(0, .55); a.x = abs(a.x) - .05;
      d = (length(a * vec2(1, 1.3 + 9. * smoothstep(.9, 1., sin(t * 1.1 + id)))) - .034) * u;
      FL(d, vec4(0, 1, 0, 0)); FL(d + .014 * u, K);
    }
  }
  fig(l, p); ptl(l, p);
  O = l;
}
