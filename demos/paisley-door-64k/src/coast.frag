// Chapter 5: the coast. A Julia set drawn from its repelling fixed point: z = z* + d, d' = lam d + d^2,
// which loses no precision however deep the zoom goes. Escape bands are flat inks with brushed edges.
// uK[0] = offset x,y, scale, turn; uK[1].x = zoom in loops of the fixed point's multiplier
#define LN(d,w) l.a=max(l.a,st(d,w))
vec2 cm(vec2 a, vec2 b) { return vec2(a.x * b.x - a.y * b.y, a.x * b.y + a.y * b.x); }
void main() {
  vec2 p = pre();
  vec2 q = bo(p, .003) - uK[3].xy, lam = uK[2].xy, zs = lam * .5, d, z;
  float Z = uK[1].x, nu = -1., n, f, e, W = .003;
  vec2 g = lam, c0 = vec2(0);
  d = cm(rt(uK[0].w) * q * uK[0].z, exp(-Z * .5 * log(dot(lam, lam))) * vec2(cos(Z * atan(lam.y, lam.x)), -sin(Z * atan(lam.y, lam.x)))) + uK[0].xy;
  // the same loop draws the Mandelbrot set, the map this coast is one point of
  if (uK[3].z > 0.) c0 = rt(uK[0].w) * q * uK[0].z + uK[0].xy, g = zs = d = vec2(0);
  for (int i = 0; i < 132; i++) {
    d = cm(g + d, d) + c0;
    z = zs + d; e = dot(z, z);
    if (e > 256.) { nu = float(i) + 1. - log2(.5 * log2(e) / 4.); break; }
  }
  e = nu * uK[1].y + uK[1].z;
  f = fwidth(e);
  vec4 l = vec4(0);
  if (nu < 0.) {
    // the land: grey until the traveller's colour spreads over it, then one tint for each of the three basins
    n = mod(floor((atan(d.y, d.x) - uK[2].z) / 2.0944 + .5), 3.);
    e = .5 + .12 * sin(q.y * 30. + q.x * 9.);
    // later still, small flowers open all over it
    g = fract(p * 9. + .5 * floor(p.yx * 9.)) - .5; f = atan(g.y, g.x);
    e *= 1. - uK[4].x * fl((length(g) - .2 - .1 * cos(f * 5.)) / 9.) * (1. - .8 * fl((length(g) - .08) / 9.));
    l = mix(vec4(0, 0, 0, ht(e * .45, .6)), n < 1. ? vec4(0, ht(e, .3), 0, 0) : n < 2. ? vec4(ht(e * .8, 1.), 0, 0, 0) : vec4(0, 0, ht(e * .9, .7), 0), fl(length(p - uF[1]) - uK[1].w));
  }
  else {
    nu = e;
    n = mod(floor(nu), 6.);
    l = n < 1. ? vec4(1, 0, 0, 0) : n < 2. ? vec4(0, 1, 0, 0) : n < 3. ? vec4(1, .9, 0, 0) : n < 4. ? vec4(0, 0, 1, 0) : n < 5. ? vec4(0, 0, ht(.45, .8), 0) : vec4(0);
    // beads strung along every other band, counted by the angle the orbit left at
    e = atan(z.y, z.x) * 2.546;
    if (mod(n, 2.) < 1. && f < .15) l = mix(l, vec4(0), fl((length(vec2(fract(nu) - .5, (fract(e) - .5) * .7)) - .2) / f * gx));
    // brushed band edges, pooling into solid ink at the shore
    LN(abs(fract(nu + .5) - .5) / max(f, 1e-5) * gx, W);
    l = mix(l, vec4(0, 0, 0, 1), smoothstep(.3, .7, f));
  }
  // paisley boats ride the bands outward, as fast as the coast falls away
  for (float i = 0.; i < 3.; i++) {
    e = fract(uK[4].y + i / 3.);
    q = p - uK[3].xy - exp(e * 3.42 - 3.2) * vec2(cos(i * 2.1 + uT * .2 + 2.), sin(i * 2.1 + uT * .2 + 2.));
    f = .02 + .08 * e;
    Z = pz(rt(1.6 + i * 2.1 + .2 * sin(uT * 3. + i)) * q / f) * f;
    if (uK[4].x + uK[1].w > 0.) { l = mix(l, vec4(0), fl(Z - .008)); l = mix(l, vec4(i < 1., i > 1., i == 1., 0), fl(Z)); LN(Z, W * .8); l = mix(l, vec4(0), fl(Z + .3 * f)); }
  }
  // a compass rose, since the first thing we see here is a map
  if (uK[3].w > 0.) {
    q = (p - vec2(-.64, -.27)) / uK[3].w; e = atan(q.y, q.x) * 1.2732 + .5; f = length(q);
    n = fract(e) - .5;
    Z = (f - mix(mod(floor(e), 2.) < 1. ? .13 : .08, .028, abs(n) * 2.)) * .45 * uK[3].w;
    l = mix(l, vec4(0), fl((f - .17) * uK[3].w));
    LN((f - .165) * uK[3].w, W * .6); LN((f - .15) * uK[3].w, W);
    l = mix(l, vec4(0, 0, 0, step(0., n)), fl(Z)); LN(Z, W * .6);
  }
  fig(l, p); ptl(l, p);
  O = l;
}
