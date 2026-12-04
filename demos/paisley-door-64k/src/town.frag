// Chapter 8: the town. Grey rows of houses; colour spreads from one open window.
// uK[0] = camera x,y,zoom; uK[1] = front radius, sun
#define LN(d,w) l.a=max(l.a,st(d,w))
#define FL(d,v) l=mix(l,v,fl(d))
vec4 sel(float i) { i = mod(i, 5.); return i < 1. ? vec4(0, 0, 1, 0) : i < 2. ? vec4(1, .9, 0, 0) : i < 3. ? vec4(1, 0, 0, 0) : i < 4. ? vec4(0, 1, 0, 0) : vec4(0, 1, 1, 0); }
void main() {
  vec2 p = pre();
  float zm = uK[0].z, W = .0024, d, e, s, id, x, hh, wd, c, t = uT, F = uK[1].x, r, th;
  vec2 q = p / zm + uK[0].xy, a, b, S = vec2(-.36, -.02);
  gx = 1. / uR.y / zm; gw = .7 + .6 * ns(q * 6. + uB);
  q = bo(q, .003);
  a = q - S; r = length(a); th = atan(a.y, a.x);
  // the colour front, with a wavering edge
  d = r - F * (1. + .1 * sin(th * 5. + t) + .05 * sin(th * 13. - t * 2.));
  c = step(d, 0.);
  q += c * .006 * sin(q.yx * 9. + t * vec2(1.1, .8));
  vec4 l = vec4(0), K = vec4(0, 0, 0, 1), I1 = vec4(0, 1, 0, 0), v;
  // sky
  if (c > 0.) {
    l.g = ht(clamp(.15 + q.y * .9, 0., .7), .26);
    b = q - vec2(.52, .3); e = length(b);
    v = I1 + vec4(1, 0, 0, 0) * step(.5, fract(atan(b.y, b.x) * 1.91 + t * .05)) * step(.075, e);
    FL(e - .07 - uK[1].y * (.3 + .04 * sin(atan(b.y, b.x) * 12. + t)), v * step(.075, e) * step(.5, fract(atan(b.y, b.x) * 3.82 + t * .1)) + v * step(e, .075));
    LN(e - .07, W);
    // a rainbow in the inks at hand, from the open window to the sun
    b = q - vec2(.08, -.3); e = (length(b) - .52 * min(1., F)) * 30.;
    if (abs(e) < 2.) v = sel(floor(e) + 2.), l = mix(l, v, fl(-q.y * 0. - 1.)), l = v, LN(abs(fract(e) - .5) / 30. - .0166, W * .5);
    // clouds have found their curl
    b = q - vec2(mod(t * .02 + .5, 2.2) - 1.1, .34);
    e = pz(rt(1.9) * b / .09) * .09; FL(e - .005, vec4(0)); FL(e, vec4(0)); LN(e, W); LN(e + .02, W * .6);
    // it rains petals now
    b = vec2(q.x * 9. + q.y * 2., q.y * 6.); b.y += t * .5 + 7. * h2(vec2(floor(b.x), 1));
    e = pe(rt(t + floor(b.y)) * (fract(b) - .5) * 4. + vec2(0, .5)) / 36.;
    if (h2(floor(b)) > .7) FL(e, vec4(1, 0, 0, 0)), LN(e, W * .5);
    // and balloons go up over the roofs
    for (float i = 0.; i < 3.; i++) {
      b = q - vec2(-.1 + .37 * i + .03 * sin(t + i), -.5 + (.75 + .13 * i) * uK[1].z);
      e = length(b * vec2(1, .85)) - .055;
      FL(e - .005, vec4(0)); FL(e, sel(i * 2.) * step(.5, fract(atan(b.x, b.y) * 1.6 + .25)) + sel(i * 2. + 3.) * step(fract(atan(b.x, b.y) * 1.6 + .25), .5)); LN(e, W);
      e = bx(b + vec2(0, .095), vec2(.012, .01)); FL(e, K);
      LN(sg(vec2(abs(b.x), b.y), vec2(.03, -.055), vec2(.011, -.086)), W * .5);
    }
  } else {
    b = vec2(q.x * 34. + q.y * 11., q.y * 6.);
    b.y += uB * .83 + 7. * h2(vec2(floor(b.x), 1));
    if (h2(floor(b)) > .6) l.a = fl(abs(fract(b.x) - .5) / 34. - .0008) * step(fract(b.y), .5);
  }
  // the clock tower: its hands start to move when the colour gets there
  a = q - vec2(.42, .12);
  d = bx(a, vec2(.045, .3)); e = max(abs(a.x) * 2.2 + a.y - .4, .3 - a.y);
  FL(e, c > 0. ? sel(2.) : vec4(0, 0, 0, ht(.42, .5))); LN(e, W);
  FL(d, c > 0. ? sel(4.) * step(.5, fract(a.y * 20.)) + I1 : vec4(0, 0, 0, ht(.2, .5))); LN(d, W);
  d = length(a - vec2(0, .23)) - .033; FL(d, vec4(0)); LN(d, W);
  LN(sg(a, vec2(0, .23), vec2(0, .23) + .024 * vec2(sin(c * t * 3.), cos(c * t * 3.))), W * .7); LN(sg(a, vec2(0, .23), vec2(.012, .24)), W);
  for (float i = 0.; i < 3.; i++) {
    s = .55 + .3 * i;
    a = (q - vec2(0, .06 - .2 * i)) / s; a.x += i * .37 + 3.;
    id = floor(a.x / .25) + i * 9.; x = (fract(a.x / .25) - .5) * .25;
    hh = .1 + .17 * h2(vec2(id, 1)); wd = .085 + .035 * h2(vec2(id, 7));
    // smoke: straight up in the grey, in curls afterwards
    b = vec2(x - wd * .5, a.y - hh - wd); e = b.y * 30. - t * 2.;
    d = (abs(b.x - c * .012 * sin(e) * min(1., b.y * 8.)) - .004 - .004 * c * (1. + sin(e * .5))) * s;
    if (b.y > 0. && b.y < .13 + .03 * sin(id)) { if (c > 0.) FL(d, vec4(0)), LN(d, W * .6); else l.a = max(l.a, fl(d) * ht(.3, .5)); }
    // chimney, roof, body
    d = bx(vec2(x - wd * .5, a.y - hh - wd * .5), vec2(.012, wd * .45)) * s;
    FL(d, c > 0. ? sel(id + 3.) : vec4(0, 0, 0, ht(.3, .5))); LN(d, W);
    e = max(abs(x) * .85 + a.y - hh - wd * .85 - .012, hh - a.y) * s;
    FL(e, c > 0. ? sel(id + 2.) * step(.4, fract((a.y + abs(x)) * 40.)) + sel(id) * .0 : vec4(0, 0, 0, ht(.42, .5)));
    LN(e, W);
    d = bx(vec2(x, a.y - hh * .5 + .3), vec2(wd, hh * .5 + .3)) * s;
    FL(d, c > 0. ? sel(id) : vec4(0, 0, 0, ht(.1 + .07 * i, .5))); LN(d, W);
    // windows
    b = vec2(abs(x) - wd * .45, mod(a.y - .02, .075) - .04);
    e = max(bx(b, vec2(.016, .022)), a.y - hh + .02) * s;
    if (a.y > .0) {
      FL(e, c > 0. ? I1 : vec4(0)); LN(e, W * .7);
      // somebody comes to every window the colour reaches
      b.y += .014 - .004 * sin(t * 6. + id + b.x * 99.);
      if (c > 0. && e < 0.) FL((length(b) - .009) * s, K), LN(sg(b, vec2(0, -.012), vec2(.011 * sign(sin(id * 7.)), .004 + .008 * sin(t * 9. + id))) * s, W * .8);
    }
    // street trees: bare in the rain, in blossom afterwards
    a = (q - vec2(0, -.02 - .2 * i)) / s; a.x += i * .37 + 3.125; a.x = (fract(a.x / .25) - .5) * .25;
    d = tree(a / .028, .03 * sin(t + id), id, b, e) * .028 * s;
    FL(d, c > 0. ? vec4(0, 0, 1, 0) : K);
    d = (length(b) - .8) * e * .028 * s;
    if (c > 0.) { FL(d - .004, vec4(0)); FL(d, sel(id + 2.)); LN(d, W * .6); }
  }
  // bunting strung across the street
  e = .27 + .05 * cos(q.x * 3.6); a = vec2((fract(q.x * 11.) - .5) / 11., e - q.y);
  d = max(abs(a.x) * 2. + a.y - .045, -a.y);
  if (c > 0.) { LN(a.y, W * .6); FL(d, sel(floor(q.x * 11.))); LN(d, W * .6); }
  // the house the colour comes from
  a = q - S;
  d = bx(a + vec2(0, .2), vec2(.19, .42)); 
  e = max(abs(a.x) * .8 + a.y - .22 - .152 - .02, .22 - a.y);
  FL(e, c > 0. ? vec4(1, 0, 0, 0) * step(.4, fract((a.y + abs(a.x)) * 26.)) : vec4(0, 0, 0, ht(.42, .5))); LN(e, W * 1.3);
  FL(d, c > 0. ? vec4(0, 0, 1, 0) + vec4(.9, 0, 0, 0) * ht(.4, 1.) * step(.5, fract(a.y * 14.)) : vec4(0, 0, 0, ht(.14, .5))); LN(d, W * 1.3);
  d = bx(a, vec2(.085, .11));
  FL(d - .014, vec4(0)); LN(d - .014, W); FL(d, I1); LN(d, W);
  d = bx(vec2(abs(a.x) - .1, a.y), vec2(.014, .11)); FL(d, vec4(1, 0, 0, 0)); LN(d, W);
  d = bx(a + vec2(0, .125), vec2(.12, .011)); FL(d, vec4(0)); LN(d, W);
  d = bx(a + vec2(0, .47), vec2(.05, .11)); FL(d, c > 0. ? I1 + vec4(.9, 0, 0, 0) : vec4(0)); LN(d, W);
  // paisleys ride the front outward
  id = floor(th * 2.546 + .5);
  e = min(F * .16, .075);
  b = rt(-id / 2.546) * (q - S); b.x -= F * (.78 - .12 * h2(vec2(id, 3)));
  d = pz(rt(1.2 + id) * b / e + vec2(0, .3)) * e;
  if (F > .05 && F < 2.2) { FL(d - .006, vec4(0)); FL(d, sel(id)); LN(d, W); FL(d + .25 * e, sel(id + 2.)); FL(d + .4 * e, sel(id + 3.)); }
  gx = 1. / uR.y;
  fig(l, p); ptl(l, p);
  O = l;
}
