// The press: lays the four plates on paper, each slightly out of register.
uniform sampler2D uS;
uniform vec3 uI[45];   // inks 0..3 and paper for each of the nine chapters
uniform vec4 uA, uV, uY;   // how much of each plate is printed; image rectangle in canvas pixels; the live panel of the closing sheet
uniform vec3 uM;       // misregistration, plate separation, chapter
void main() {
  vec2 f = gl_FragCoord.xy, u = (f - uV.xy) / uV.zw, v = u, e, p;
  float s = 720. / uV.w, w = wp((u - .5) * vec2(uV.z / uV.w, 1)), m, c, tooth, j = uM.z + step(w, 0.), z = 1.;
  gx = 1. / uV.w; gw = 1.;
  // the closing sheet: nine panels, one for every world, the last one still shrinking into its place
  if (uY.w < 1.) {
    v = (u - uY.xy) / uY.zw; z = uY.w;
    if (abs(v.x - .5) > .5 || abs(v.y - .5) > .5) e = clamp(floor(u * 3.), 0., 2.), v = u * 3. - e, j = e.x + 6. - 3. * e.y, z = 1. / 3.;
  }
  p = (v - .5) * vec2(uV.z / uV.w, 1);
  int o = int(j) * 5;
  f *= s;
  // paper: long fibres, a soft tooth, a little foxing toward the edges
  tooth = ns(f * .7) * .6 + ns(f * 1.9) * .4;
  vec3 col = uI[o + 4] * (.93 + .05 * tooth + .04 * ns(f * vec2(.02, .25)) - .05 * smoothstep(.2, 1.1, length(u - .5)));
  col = mix(col, col * vec3(.86, .78, .66), .3 * smoothstep(.55, .85, fb(f * .007 + 7.)) * (.5 + .5 * fb(f * .05)));
  // hand-cut edge of the image area (and the gutters of the sheet)
  m = fl((bx(p, vec2(8. / 9., .5) - .055 * (1. - z)) + .003 * ns(p * 40.) - .001) * z);
  for (int k = 0; k < 4; k++) {
    float a = float(k) * 1.9 + .7;
    e = vec2(cos(a), sin(a));
    v = u + e * (uM.x * (.7 + .3 * sin(uB * 2.4 + a * 3.)) + uM.y * (1. + .3 * float(k))) / vec2(1280, 720);
    c = texture(uS, v)[k] * uA[k] * m * step(abs(v.x - .5), .5) * step(abs(v.y - .5), .5);
    // uneven ink film, and pinholes where the paper tooth shows through
    w = c * (1. - c);
    c *= .8 + .2 * fb(f * .03 + a * 9.);
    c *= 1. - .55 * smoothstep(.58, .86, tooth) * (.4 + .6 * fb(f * .1 - a * 5.)) - .25 * ns(f * 1.3 + a);
    vec3 i = uI[o + k];
    col = mix(col, mix(col * i, i, k == 3 ? .8 : .3), c);
    col = mix(col, col * i, 1.6 * w);   // ink piles up at the edge of every shape
  }
  // printer's marks in the margin: a register target and a dot of each ink in use
  gx = 33. / uV.w; p = (gl_FragCoord.xy - vec2(uV.x + uV.z * .5, uV.y - .017 * uV.w)) * gx;
  c = min(abs(length(p) - .25), max(min(abs(p.x), abs(p.y)), length(p) - .42));
  col = mix(col, col * uI[o + 3], .7 * fl(c - .03));
  for (int k = 0; k < 4; k++) col = mix(col, col * uI[int(uM.z) * 5 + k], fl(length(p - vec2(1.5 + .9 * float(k), 0)) - .27) * (.75 + .25 * tooth));
  gx = 1. / uV.w;
  // the wipe edge is a drawn line in the key ink
  w = wp((u - .5) * vec2(uV.z / uV.w, 1));
  if (uW.x > 0.) col = mix(col, col * uI[o + 3], .9 * m * max(st(w, .004), st(w + .012, .0015)));
  O = vec4(col, 1);
}
