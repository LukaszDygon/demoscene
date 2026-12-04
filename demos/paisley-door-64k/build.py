#!/usr/bin/env python3
"""Build dist/paisley-door-64k.fable-5.2-high.html from src/.

    python3 build.py              -> dist/<name>.html and dist/music.min.js, prints the sizes
    python3 build.py dbg out.html -> a copy that keeps the /*DBG*/.../*END*/ hooks (window.__dbg)

All GLSL sources are minified together with one identifier map (the common block is shared by
every chapter). Uniforms named u[A-Z]* keep their names for the JS lookups. JavaScript goes
through terser (TERSER=/path/to/terser, default: any copy in a sibling demo's node_modules).
No packer: the output is plain text.
"""
import re, json, sys, os, subprocess, pathlib, itertools, collections, glob
R = pathlib.Path(__file__).parent
NAME = 'paisley-door-64k.fable-5.2-high.html'
SH = {'COMMON': 'common.glsl', 'ROOM': 'room.frag', 'TUNNEL': 'tunnel.frag', 'SEA': 'sea.frag', 'GARDEN': 'garden.frag',
      'COAST': 'coast.frag', 'SUN': 'sun.frag', 'TOWN': 'town.frag', 'FOREST': 'forest.frag', 'PRINT': 'print.frag'}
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
    # shorten float literals: 0.5 -> .5, 1.0 -> 1., 2.50 -> 2.5
    def num(m):
        t = m.group(0)
        if '.' in t and 'e' not in t.lower():
            t = t.rstrip('0') if not t.endswith('.') else t
            if t.startswith('0.') and len(t) > 2: t = t[1:]
        return t
    s = re.sub(r'(?<![\w.])\d+\.\d*(?![\w.])', num, s)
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
        out[key] = ''.join(lines).replace('\n\n', '\n').strip() + '\n'
    return out

def terser(code, top):
    exe = os.environ.get('TERSER') or next(iter(sorted(glob.glob(str(R.parent / '*/node_modules/.bin/terser')))), 'terser')
    args = [exe, '--ecma', '2020', '-c', 'passes=3,unsafe=true,unsafe_arrows=true,unsafe_math=true,booleans_as_integers=true,pure_getters=true', '-m'] + (['--toplevel'] if top else [])
    return subprocess.run(args, input=code, capture_output=True, text=True, check=True).stdout.strip()

DBG = 'dbg' in sys.argv
rd = lambda n: (R / 'src' / n).read_text()
strip = lambda s: s if DBG else re.sub(r'/\*DBG\*/.*?/\*END\*/', '', s, flags=re.S)
gl = glsl_all({k: rd(v) for k, v in SH.items() if (R / 'src' / v).exists()})
main = strip(rd('main.js'))
for k, v in gl.items():
    main = main.replace('"$%s$"' % k, json.dumps(v))
music = terser(strip(rd('music.js')), False)
main = terser(main, True)
(R / 'dist').mkdir(exist_ok=True)
html = rd('index.html').strip().replace('/*MUSIC*/', music).replace('/*MAIN*/', main)
out = pathlib.Path(sys.argv[2]) if DBG else R / 'dist' / NAME
out.write_text(html)
(R / 'dist' / 'music.min.js' if not DBG else out.with_suffix('.music.js')).write_text(music)
print(out.name, len(html.encode()), 'bytes; music', len(music.encode()), '; main', len(main.encode()), '; glsl', sum(len(v) for v in gl.values()), {k: len(v) for k, v in gl.items()})
