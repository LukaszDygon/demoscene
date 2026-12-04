#!/usr/bin/env python3
"""Build dist/wet-show-64k.fable-5.2-high.html from src/.

    python3 build.py          -> dist/<name>.html and dist/music.min.js, prints the sizes

All GLSL sources are minified together with one identifier map (the shared common block must
agree with every shader). Uniforms named u[A-Z]* keep their names for the JS lookups.
JavaScript goes through terser (TERSER=/path/to/terser, default: a copy in a sibling demo).
No packer: the output is plain text. The shipped file keeps a tiny dev gate: opening it with a
#hash runs no audio and exposes __s(t) (seek + render) for tools/shot.mjs.
"""
import re, json, sys, os, subprocess, pathlib, itertools, collections
R = pathlib.Path(__file__).parent
NAME = 'wet-show-64k.fable-5.2-high.html'
SH = {'COMMON': 'common.glsl', 'FS': 'fs.vert', 'VEL': 'vel.frag', 'JAC': 'jac.frag', 'PROJ': 'proj.frag',
      'DYE': 'dye.frag', 'RD': 'rd.frag', 'BEAD': 'bead.frag', 'WAV': 'wav.frag', 'EMU': 'emu.frag', 'ADV': 'adv.frag', 'BEN': 'ben.frag', 'KRA': 'kra.frag', 'KRB': 'krb.frag', 'MAT': 'mat.frag', 'BZ': 'bz.frag', 'COMP': 'comp.frag', 'POST': 'post.frag'}
KEEP = set("""void float int uint bool vec2 vec3 vec4 mat2 mat3 mat4 ivec2 ivec3 ivec4 uvec2 uvec3 uvec4 uniform in out inout
const if else for while do return break continue discard precision highp mediump lowp sampler2D true false struct
switch case default flat smooth centroid invariant layout location std140 sin cos tan asin acos atan pow exp exp2 log log2
sqrt inversesqrt abs sign floor ceil fract mod min max clamp mix step smoothstep length distance dot cross normalize
reflect refract texture texelFetch textureSize textureLod round trunc transpose inverse dFdx dFdy fwidth
gl_FragCoord gl_Position gl_VertexID gl_InstanceID gl_PointSize gl_PointCoord gl_FrontFacing gl_FragDepth main define
version es asm class union enum typedef template this goto inline noinline volatile public static extern external
interface long short double half fixed unsigned superp input output filter sizeof cast namespace using packed resource
patch sample subroutine common partition active attribute varying""".split())

def names():
    al = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
    for n in itertools.count(1):
        for t in itertools.product(al, repeat=n):
            s = ''.join(t)
            if s not in KEEP and not re.match(r'^[ua][A-Z]', s) and not set(s) <= set('xyzwrgbastpq'): yield s

def glsl_all(srcs):
    s = ''.join('\n#@%s\n%s' % (k, v) for k, v in srcs.items())
    s = re.sub(r'//[^\n]*', '', s)
    s = re.sub(r'/\*.*?\*/', '', s, flags=re.S)
    ident = re.compile(r'(?<![\w.])[A-Za-z_]\w*')
    keep = lambda m: m in KEEP or m.startswith('gl_') or re.match(r'^u[A-Z]', m) or m in srcs
    freq = collections.Counter(m for m in ident.findall(s) if not keep(m))
    gen = names()
    ren = {k: next(gen) for k, _ in freq.most_common()}
    s = ident.sub(lambda m: ren.get(m.group(0), m.group(0)), s)
    out = {}
    for part in s.split('\n#@')[1:]:
        key, body = part.split('\n', 1)
        lines = []
        for line in body.split('\n'):
            line = line.strip()
            if not line: continue
            if line.startswith('#'):
                lines.append('\n' + re.sub(r'\s+', ' ', line) + '\n'); continue
            line = re.sub(r'\s+', ' ', line)
            line = re.sub(r' ?([{}()\[\];,=+\-*/<>?:&|!^%]) ?', r'\1', line)
            if lines and not lines[-1].endswith('\n') and re.match(r'\w', line) and re.search(r'\w$', lines[-1]): line = ' ' + line
            lines.append(line)
        t = ''.join(lines).replace('\n\n', '\n').strip() + '\n'
        t = re.sub(r'(?<![\w.])0\.(\d)', r'.\1', t)           # 0.5 -> .5
        t = re.sub(r'(?<![\w.])(\d+)\.0(?![\d.eE])', r'\1.', t)  # 2.0 -> 2.
        out[key] = t
    return out

def terser(code, top):
    exe = os.environ.get('TERSER')
    if not exe:
        for d in ['.', '../home-made-64k', '../underglow-64k', '../cowbell-grand-prix-64k']:
            p = R / d / 'node_modules/.bin/terser'
            if p.exists(): exe = str(p); break
    args = [exe, '--ecma', '2020', '-c', 'passes=3,unsafe=true,unsafe_arrows=true,unsafe_math=true,booleans_as_integers=true,pure_getters=true', '-m'] + (['--toplevel'] if top else [])
    return subprocess.run(args, input=code, capture_output=True, text=True, check=True).stdout.strip()

rd = lambda n: (R / 'src' / n).read_text()
gl = glsl_all({k: rd(v) for k, v in SH.items()})
main = rd('main.js')
for k, v in gl.items():
    main = main.replace('"$%s$"' % k, json.dumps(v))
assert not re.search(r'"\$[A-Z]+\$"', main), 'unreplaced shader placeholder'
music = terser(rd('music.js'), False)
if 'raw' not in sys.argv: main = terser(main, True)
(R / 'dist').mkdir(exist_ok=True)
(R / 'dist' / 'music.min.js').write_text(music)
html = rd('index.html').strip().replace('/*MUSIC*/', music).replace('/*MAIN*/', main)
out = R / 'dist' / NAME
out.write_text(html)
print(out.name, len(html.encode()), 'bytes; music', len(music.encode()), '; main', len(main.encode()), '; glsl', sum(len(v) for v in gl.values()))
