// Chapter 6: the great sun. uK[0] = centre x,y, radius, turn; uK[1] = eye open, petal home, burst radius
#define LN(d,w) l.a=max(l.a,st(d,w))
#define FL(d,v) l=mix(l,v,fl(d))
void main() {
  vec2 p = pre();
  vec2 q = bo(p, .004) - uK[0].xy, a;
  float R = uK[0].z, r = length(q), th = atan(q.y, q.x) + uK[0].w, d, e, h, W = .003, t = uT, o = uK[1].x, i;
  vec4 K = vec4(0, 0, 0, 1), I0 = vec4(1, 0, 0, 0), I1 = vec4(0, 1, 0, 0), I2 = vec4(0, 0, 1, 0), l = I2, m;
  // night with paper stars, until the sun bursts into two beating fans of rays
  a = p * 5.; e = h2(floor(a)); a = fract(a) - .5 - .4 * (vec2(e, fract(e * 7.3)) - .5);
  d = sqrt(abs(a.x)) + sqrt(abs(a.y));
  if (e > .35) l = mix(l, vec4(0), fl((d * d - .08 - .3 * fract(e * 13.7) * (.7 + .3 * sin(uB * e * 3.))) * .08));   // they twinkle
  m = I1 * bw(th * 2.546 + t * .06, gx / r * 2.546);
  m.r = bw(th * 2.865 - t * .08, gx / r * 2.865) * (.55 + .45 * step(.5, fract(r * 9. - t * 1.5)));
  m.b = bw(th * 1.273 + .25 + t * .06, gx / r * 1.273) * bw(r * 2.5 - t * .5, gx * 2.5) * (1. - m.g);
  d = r - uK[1].z * (1. + .06 * sin(th * 8. + t * 3.));
  FL(d, m); l.a = max(l.a, st(d, W) * step(.01, uK[1].z));
  // eight open hands at the ends of the rays, an eye in every palm
  h = fl(d + .25); m = l;
  i = floor(th / .7854 + .5); e = th - i * .7854;
  a = r * vec2(sin(e), cos(e)); a.y -= R * 2.5;
  d = hnd(a / R / .8) * R * .8;
  FL(d - .012, vec4(0)); FL(d, vec4(0)); LN(d, W);
  a.y -= R * .24;
  d = max(length(a - vec2(0, R * .1)), length(a + vec2(0, R * .1))) - R * .16; FL(d, I1); LN(d, W * .7); FL(length(a) - R * .04, K);
  l = mix(m, l, h);
  // two more rings: teeth turning against the flames, and a string of moons
  h = uK[2].x;
  d = max(abs(r - R * 2.08) - R * .13 * h, (abs(fract((th - uT * .3) * 3.8197) - .5) - .25) * r / 3.8197 + (r - R * 2.08) * .5);
  if (h > 0.) { FL(d - .008, vec4(0)); FL(d, I2); LN(d, W * .7); }
  d = uK[2].y > 0. ? length(vec2((fract((th + uT * .2) * 2.5465) - .5) * r / 2.5465, r - R * 2.38)) - R * .075 * uK[2].y : 1.;
  FL(d - .008, vec4(0)); FL(d, I1); LN(d, W * .7); FL(length(vec2((fract((th + uT * .2) * 2.5465) - .5) * r / 2.5465 - R * .03, r - R * 2.38)) - R * .06 * uK[2].y, vec4(0));
  // three small worlds go round, behind the sun and in front of it
  for (float j = 0.; j < 3.; j++) {
    e = uT * (.5 + .1 * j) + j * 2.1;
    a = q - R * (3.1 + .5 * j) * vec2(cos(e), .35 * sin(e)) * uK[2].y;
    d = length(a) - R * (.16 + .04 * j);
    if (uK[2].y > 0. && (sin(e) < 0. || r > R * 1.9)) {
      FL(d - .008, vec4(0)); FL(d, j < 1. ? I0 : j < 2. ? I2 : I1 + I2); LN(d, W); LN(d + .03 * (1. + sin(a.y * 90.)), W * .5);
      d = abs(length(a * vec2(1, 2.6)) - R * .3) - R * .03; if (a.y < 0. || length(a) > R * (.16 + .04 * j)) FL(d, I1), LN(d, W * .5);
    }
  }
  // flames
  d = r - R * (1.8 + .17 * sin(th * 11. + t * 1.3) + .07 * sin(th * 23. - t * 2.1));
  FL(d - .01, vec4(0)); FL(d, I1 + I0 * .9); LN(d, W);
  d = r - R * (1.62 + .1 * sin(th * 11. + t * 1.3 + 1.));
  LN(d, W * .6);
  // the ring of petals; one place is empty until the petal comes home
  i = floor(th / .5236 + .5);
  e = th - i * .5236;
  a = r * vec2(sin(e), cos(e));
  d = pe(vec2(a.x, a.y - R * .98) / (R * .62)) * R * .62;
  if (mod(i - 3., 12.) != 0. || uK[1].y > 0.) { FL(d - .008, vec4(0)); FL(d, I0); LN(d, W); LN(d + .05 * R, W * .5); }
  // a ring goes out from the place where the petal came home
  l.a = max(l.a, st(length(q - vec2(0, R * 1.3)) - uK[2].z, W) * step(.001, uK[2].z) * (1. - uK[2].z * 2.));
  // the disc
  d = r - R;
  FL(d - .012, vec4(0)); FL(d, I1); LN(d, W * 1.6); LN(d + .09 * R, W * .7);
  l.a = max(l.a, fl(length(vec2((fract(th * 3.8197) - .5) * r / 3.8197, r - .82 * R)) - .022 * R));
  LN(d + .27 * R, W * .7);
  l.r = max(l.r, ht(.45, .3) * fl(d + .27 * R));
  // the eye
  q = rt(-uK[0].w) * q;
  a = vec2(.46 * R, max(o, .02) * .26 * R);
  h = (a.x * a.x + a.y * a.y) / (2. * a.y);
  d = max(length(q - vec2(0, a.y - h)) - h, length(q + vec2(0, a.y - h)) - h);
  if (o > .03) {
    FL(d - .03 * R, I1); l.a = max(l.a, st(d - .03 * R, W) * step(0., q.y));
    FL(d, vec4(0));
    e = length(q) - .2 * R;
    m = l; FL(e, I2); l.r = max(l.r, fl(e + .07 * R)); 
    l.a = max(l.a, st(abs(fract(atan(q.y, q.x) * 3.82) - .5) * length(q) / 3.82, W * .5) * fl(e));
    FL(e + .11 * R, K); FL(length(q - vec2(.05, .06) * R) - .03 * R, vec4(0));
    LN(e, W);
    l = mix(m, l, fl(d));
    LN(d, W * 1.5);
  } else {
    // asleep: a lid and its lashes
    d = abs(q.y + .09 * R * (1. - q.x * q.x / a.x / a.x)) + step(a.x, abs(q.x));
    LN(d, W * 1.5);
    for (float j = -2.; j < 3.; j++) LN(sg(q, vec2(j * .15, -.09 + j * j * .015) * R, vec2(j * .19, -.17 + j * j * .012) * R), W);
  }
  fig(l, p); ptl(l, p);
  O = l;
}
