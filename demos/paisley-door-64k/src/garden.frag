// Chapter 4: the hyperbolic garden. A {7,3} tiling of the Poincare disc whose fundamental triangle
// holds half a petal, a leaf, a bud and a quarter of a butterfly. uK[0] = disc centre x,y, radius, turn;
// uK[1].x = Moebius translation along the mirror axis (periodic, so the walk never ends)
#define LN(d,w) l.a=max(l.a,st(d,w))
#define FL(d,v) l=mix(l,v,fl(d))
void main() {
  vec2 p = pre();
  float R = uK[0].z, W = .0028, a = uK[1].x, n = 0., d, e, k, th, N = uK[1].y, sa = 3.14159 / N, cQ = N > 6. ? .5 : .7071,
        dC = inversesqrt(1. - sin(sa) * sin(sa) / cQ / cQ), rC = dC * sin(sa) / cQ, M = dC - rC, V = dC * cos(sa) - sqrt(dC * dC * cos(sa) * cos(sa) - 1.);
  vec2 q = bo(p, .004), z = rt(uK[0].w) * (q - uK[0].xy) / R, w, v, u = vec2(cos(sa), sin(sa)), C = vec2(dC, 0);
  float r2 = dot(z, z);
  vec4 l = vec4(0), K = vec4(0, 0, 0, 1), I0 = vec4(1, 0, 0, 0), I1 = vec4(0, 1, 0, 0), I2 = vec4(0, 0, 1, 0);
  if (r2 < 1.) {
    w = vec2(z.x + a, z.y); v = vec2(1. + a * z.x, a * z.y);
    w = vec2(dot(w, v), w.y * v.x - w.x * v.y) / dot(v, v);
    for (int i = 0; i < 30; i++) {
      th = atan(w.y, w.x); th -= floor(th / sa * .5 + .5) * sa * 2.;
      if (th < 0.) th = -th, n++;
      w = length(w) * vec2(cos(th), sin(th));
      v = w - C; d = dot(v, v);
      if (d > rC * rC) break;
      w = C + v * rC * rC / d; n++;
    }
    k = R * (1. - r2) / (1. - dot(w, w));
    n = mod(n, 2.);
    l = I2;
    // ground texture: a halftone of yellow in every other triangle
    l.g = n * ht(.3, .9);
    // leaf toward the vertex
    v = vec2(dot(w, vec2(-u.y, u.x)), dot(w, u) - .075) / .21;
    d = pe(v) * .21 * k; FL(d, I1 + I2 * n * .6); LN(d, W);
    LN(max(abs(v.x), abs(v.y - .5) - .4) * .21 * k, W * .5);
    // stems: the edges of the heptagons
    LN((length(w - C) - rC) * k, W * 1.6);
    // butterfly on the edge midpoint (a quarter of it lives here)
    d = (length((w - vec2(M - .044, .046)) * vec2(1, 1.25)) - .034) * k; FL(d - .004, K); FL(d, vec4(0)); FL(d + .012 * k, n > 0. ? I0 : I1);
    // bud on the vertex
    d = (length(w - V * u) - .034) * k; FL(d, vec4(0)); LN(d, W); FL(d + .014 * k, I0); FL(d + .026 * k, I1);
    // petal on the mirror axis, two-toned across it
    v = vec2(w.y, w.x - .03) / .2;
    d = pe(v) * .2 * k; FL(d - .006, vec4(0)); FL(d, I0 + I1 * n * .9); LN(d, W);
    l.a = max(l.a, st(w.y * k, W * .5) * step(.07, w.x) * step(w.x, .17));
    // a ladybird walks out along every leaf, and back
    v = vec2(dot(w, vec2(-u.y, u.x)), dot(w, u) - .17 - .07 * sin(uT * .7));
    d = (length(v * vec2(1.3, 1)) - .014) * k; FL(d - .004, vec4(0)); FL(d, I0); LN(d, W * .7); LN(v.x * k + step(.014, abs(v.y)), W * .4);
    FL((length(vec2(abs(v.x) - .005, v.y + .003)) - .003) * k, K);
    // heart of the flower
    d = length(w) * k; FL(d - .055 * k, I1); LN(d - .055 * k, W);
    l.a = max(l.a, fl(length(vec2(length(w) - .037, w.y)) * k - .007 * k));
    FL(d - .02 * k, K);
    // stamens between the petals
    v = rt(-sa * .5) * w;
    LN(sg(v, vec2(.058, 0), vec2(.088, 0)) * k, W * .6); d = (length(v - vec2(.092, 0)) - .008) * k; FL(d, I1); LN(d, W * .6);
    // toward the rim everything is too small to draw: solid ink
    l = mix(l, K, smoothstep(.93, .975, r2));
  } else {
    // the frame: scalloped rings, then rays on paper
    th = atan(z.y, z.x); e = sqrt(r2);
    l.g = ht(.55, .3) * bw(th * 2.228 + uT * .03, gx / R / e * 2.228);
    d = (e - 1.09 - .045 * abs(sin(th * 21.))) * R; FL(d - .006, vec4(0)); FL(d, I0); LN(d, W);
    d = (e - 1.03 - .025 * abs(sin(th * 42. + 1.57))) * R; FL(d, I1); LN(d, W * .7);
    // a chain of small flowers goes round the rim
    th = th * 3.8197 - uT * .1; v = vec2((fract(th) - .5) * e / 3.8197, e - 1.27) * R; k = atan(v.y, v.x);
    d = length(v) - (.03 + .012 * cos(k * 6.)) * R; FL(d - .006, vec4(0)); FL(d, mod(floor(th), 2.) < 1. ? I0 : I2); LN(d, W * .7); FL(length(v) - .012 * R, I1);
  }
  LN((sqrt(r2) - 1.) * R, W * 2.);
  // butterflies, their wings beating on twos
  for (float i = 0.; i < 3.; i++) {
    z = rt(.6 * sin(uT * .7 + i * 2.)) * (q - vec2(.5 * sin(uT * (.31 + .07 * i) + i * 2.), .1 + .25 * sin(uT * (.53 - .05 * i) + i * 4.))) / .055 / uK[1].z;
    z.x = abs(z.x) / (.3 + .7 * abs(sin(uB * (.9 + .2 * i) + i)));
    d = min(pe(rt(-1.) * z), pe(rt(-2.2) * z * 1.5) / 1.5) * .055;
    if (uK[1].z > 0.) { FL(d - .007, vec4(0)); FL(d, i < 1. ? I0 : i < 2. ? I1 : I2 + I0 * .0); LN(d, W); FL(d + .014, vec4(0)); LN(sg(z, vec2(0, -.3), vec2(0, .45)) * .055, W * 1.4); }
  }
  fig(l, p); ptl(l, p);
  O = l;
}
