// Chapter 2: the fall. Op-art patterns live at successive depths of a log-polar well, so each new
// one arrives from the vanishing point. uK[0] = depth, twist, pulse, things falling along; uK[1] = vanishing point x,y, scale
#define LN(d,w) l.a=max(l.a,st(d,w))
#define FL(d,v) l=mix(l,v,fl(d))
void main() {
  vec2 p = pre();
  float sc = uK[1].z;
  vec2 q = (bo(p, .003) - uK[1].xy) / sc, a, b;
  float r = length(q), th = atan(q.y, q.x), Z = uK[0].x, D = Z - log(r), L = 2.8, u = fract(D / L), w = gx / r / sc,
        m = D < 0. ? 0. : mod(floor(D / L), 9.), x, y, d, e, pu = uK[0].z, W = .0028;
  vec4 l = vec4(0), K = vec4(0, 0, 0, 1);
  if (m < 1.) {            // door frames receding
    x = (Z - log(max(abs(q.x) * 2.1, abs(q.y)))) * 2.6 + pu * .2;
    l.a = bw(x, w * 2.6);
  } else if (m < 2.) {     // the room inside its own door, on a spiral without end
    a = vec2(log(r), th); a = vec2(a.x - a.y * .152, a.y + a.x * .152); a.x -= Z * .5;
    a = exp(mod(a.x, .9555)) * vec2(cos(a.y), sin(a.y));
    e = r * sc / length(a);                         // screen size of one unit of the picture
    x = bx(a, vec2(.9, 1.9)); d = bx(a, vec2(2.34, 4.94));
    u = x < 0. ? 1. / 2.6 : d < 0. ? 1. : 2.6;      // scale of the room this point is in
    l.a = st(abs(fract(a.x / u * 2.2) - .5) * u / 2.2 * e, W * .4);
    if (a.y < -1.9 * u) l.a = ht(.16, .9);
    LN((a.y + 1.9 * u) * e, W);
    // door frames: a band of ink between two lines
    x = max(-x, x - .14) * e; d = max(-d, d - .364) * e;
    l = mix(l, vec4(1, 0, 0, 0), max(fl(x), fl(d)));
    l = mix(l, vec4(0, 0, 1, 0), max(fl(x + .05 * e), fl(d + .13 * e)));
    LN(x, W); LN(d, W);
    u = fract(D / L);
  } else if (m < 3.) {     // squares that turn as they fall
    a = rt(D * .45 + uK[0].y) * q; a *= a;
    x = (Z - .25 * log(dot(a, a))) * 3. + pu * .25;
    y = step(.5, fract(x * .5 + .25));
    x = bw(x, w * 3.);
    l.a = x * y; l.r = x * (1. - y);
  } else if (m < 4.) {     // checker in complementary inks
    x = bw(D * 1.6 + pu * .2, w * 1.6);
    y = bw(th * 2.228 + D * .35 + uK[0].y * .3, w * 2.228);
    x = x + y - 2. * x * y;
    l.r = x; l.g = 1. - x;
  } else if (m < 5.) {     // every cell of the well looks back
    y = floor(D * 1.2732 + .25 * pu);
    a = vec2(fract(th * 1.2732 + y * .5 + uK[0].y * .2) - .5, fract(D * 1.2732 + .25 * pu) - .5);
    e = r * .785 * sc;
    x = .62 - .3 * smoothstep(.8, 1., sin(uT * 1.3 + y * 2.4));          // a slow blink
    d = (length(vec2(a.x, abs(a.y) + x - .2)) - x) * e;
    l = vec4(0, 1, 0, 0);
    FL(d - .1 * e, vec4(1, 0, 0, 0)); FL(d, vec4(0)); LN(d, W);
    a -= .09 * normalize(uF[1] - p + 1e-4) * vec2(1, -1);                 // they follow the one who falls
    x = max((length(a) - .15) * e, d); FL(x, vec4(0, 0, 1, 0)); LN(x, W * .7);
    FL(max((length(a) - .07) * e, d), K);
  } else if (m < 6.) {     // a carpet with holes in its holes
    a = vec2(th * 1.2732 + uK[0].y * .3, D * 1.2732);
    d = 1.;
    for (float i = 1.; i < 30.; i *= 3.) d = min(d, (max(abs(fract(a.x * i) - .5), abs(fract(a.y * i) - .5)) - .167) / i);
    l = mix(vec4(0), vec4(0, 0, 1, 0), fl(-d * r * .785 * sc)); LN(d * r * .785 * sc, W * .7);
  } else if (m < 7.) {     // two ring families beat against each other
    a = vec2(.13 * sin(uT * .9), .05 * cos(uT * .7));
    l.b = bw(length(q - a) * 17. - uT * 2.5, gx * 17. / sc);
    l.r = bw(length(q + a) * 17. - uT * 2.5 + pu * .3, gx * 17. / sc);
  } else if (m < 8.) {     // paisleys circling the drain
    y = floor(D * .955);
    a = vec2(fract(th * .955 + y * .37 - uK[0].y * .3) - .5, fract(D * .955) - .5);
    e = r * 1.047 * sc;
    d = pz(rt(1.1 + y) * a * 3.3 + vec2(0, .4)) / 3.3 * e;
    l = vec4(0, 1, 0, 0);
    FL(d - .1 * e, vec4(0, 1, 1, 0)); FL(d - .03 * e, vec4(0)); FL(d, vec4(1, 0, 0, 0)); LN(d, W); FL(d + .05 * e, vec4(1, 1, 0, 0)); FL(d + .09 * e, vec4(0, 0, 1, 0));
  } else {                 // rays that sway
    x = th * 2.546 + .7 * sin(D * 2.5 + uT * 1.5) + pu * .2;
    l.b = bw(x, w * 2.546);
    l.g = bw(x * 2. + .25, w * 5.1) * (1. - .7 * l.b);
    l.r = bw(D * 2.2, w * 2.2) * (1. - l.b);
  }
  // drawn ring where one pattern gives way to the next, and the dark at the bottom of the well
  l = mix(l, K, max(st(min(u, 1. - u) * L * r * sc, .005 + r * .012), fl((r - .028) * sc)));
  // hands reach in from the rim, and miss
  x = floor(th / 1.0472 + .5); y = th - x * 1.0472;
  d = hnd(vec2(r * sin(y), 1.9 - 1.2 * uK[0].w - .06 * sin(uT * 2. + x * 2.) - r * cos(y)) / .2) * .2 * sc;
  FL(d - .01, vec4(0)); FL(d, vec4(0)); LN(d, W);
  // the things of the room fall too: the clock, the chair, the flower in its pot
  for (float i = 0.; i < 3.; i++) {
    x = uT * (.5 + .13 * i) + i * 2.1; e = (.085 + .03 * i) * uK[0].w * sc;
    a = rt(uT * (.9 + .3 * i) + i) * (q * sc - sc * (.33 + .1 * sin(uT * .31 + i * 2.)) * vec2(cos(x), sin(x))) / e;
    if (i < 1.) {
      d = bx(a, vec2(.3, 1));
      x = min(length(a - vec2(0, .6)) - .2, min(length(a - vec2(.2 * sin(uT * 6.), -.55)) - .1, sg(a, vec2(0, .2), vec2(.2 * sin(uT * 6.), -.55))));
    } else if (i < 2.) {     // the picture in its frame
      d = bx(a, vec2(.7, .85));
      x = min(abs(d + .14), min(max(a.y + .15 - .25 * cos(a.x * 2.4), d + .14), length(a - vec2(.2, .35)) - .15));
    } else {                 // the flower in its pot
      b = a - vec2(.1, .55); y = atan(b.y, b.x);
      d = min(max(abs(a.x) - .3 - a.y * .25, abs(a.y + .65) - .3), min(sg(a, vec2(0, -.35), vec2(.1, .5)) - .03, length(b) - .25 - .1 * cos(y * 5.)));
      x = length(b) - .1;
    }
    if (e > 0.) { FL((d - .12) * e, vec4(0)); LN(d * e, W); LN(x * e, W * .7); if (i > 1.) FL(x * e, vec4(1, 0, 0, 0)); }
  }
  fig(l, p); ptl(l, p);
  O = l;
}
