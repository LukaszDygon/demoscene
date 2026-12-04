#!/usr/bin/env python3
"""Build dist/seedfall-64k.fable-5.2-high.html from src/.

    python3 build.py              -> dist/<name>.html and dist/music.min.js, prints the sizes
    python3 build.py dbg out.html -> a copy that keeps the /*DBG*/.../*END*/ hooks (window.__dbg)

src/shaders.glsl holds every shader as chunks that start with a line `//@NAME`. All chunks are
minified together with one identifier map (so the shared head, varyings and macros agree); uniforms
named u[A-Z]* and the array U keep their names for the JS lookups. In main.js the string "$NAME$"
is replaced by the minified chunk. JavaScript goes through terser (TERSER=/path/to/terser, default:
node_modules here, else a sibling demo's copy). No packer: the output is plain text.
"""
import re, json, sys, os, subprocess, pathlib, itertools, collections
R = pathlib.Path(__file__).parent
NAME = 'seedfall-64k.fable-5.2-high.html'
KEEP = set("""void float int uint bool vec2 vec3 vec4 mat2 mat3 mat4 ivec2 ivec3 ivec4 uvec2 uvec3 uvec4 uniform in out inout
const if else for while do return break continue discard precision highp mediump lowp sampler2D true false struct
switch case default flat smooth centroid invariant layout location sin cos tan asin acos atan pow exp exp2 log log2
sqrt inversesqrt abs sign floor ceil fract mod min max clamp mix step smoothstep length distance dot cross normalize
any all not isnan isinf lessThan greaterThan equal notEqual mat2x3 reflect refract texture texelFetch textureSize textureLod round trunc transpose inverse dFdx dFdy fwidth
gl_FragCoord gl_Position gl_VertexID gl_InstanceID gl_PointSize gl_PointCoord gl_FrontFacing gl_FragDepth main define
if ifdef ifndef elif endif version es U O CH asm class union enum typedef template this goto inline noinline volatile
public static extern external interface long short double half fixed unsigned superp input output filter sizeof cast
namespace using packed resource patch sample subroutine common partition active attribute varying""".split())

def names():
    al = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
    for n in itertools.count(1):
        for t in itertools.product(al, repeat=n):
            s = ''.join(t)
            if s not in KEEP and not re.match(r'^u[A-Z]', s) and not set(s) <= set('xyzwrgbastpq'): yield s

def num(m):
    a, b = m.group(1).lstrip('0'), m.group(2).rstrip('0')
    return (a + '.' + b) if (a or b) else '0.'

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
    s = re.sub(r'(?<![\w.])(\d*)\.(\d*)(?![\w.])', num, s)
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
            if lines and not lines[-1].endswith('\n') and re.match(r'[\w.]', line) and re.search(r'\w$', lines[-1]): line = ' ' + line
            lines.append(line)
        out[key] = ''.join(lines).replace('\n\n', '\n').strip() + '\n'
    return out

def terser(code, top):
    cands = [os.environ.get('TERSER'), R / 'node_modules/.bin/terser'] + sorted(R.parent.glob('*/node_modules/.bin/terser'))
    exe = next(str(c) for c in cands if c and pathlib.Path(c).exists())
    args = [exe, '--ecma', '2020', '-c', 'passes=3,unsafe=true,unsafe_arrows=true,unsafe_math=true,booleans_as_integers=true,pure_getters=true', '-m'] + (['--toplevel'] if top else [])
    r = subprocess.run(args, input=code, capture_output=True, text=True)
    if r.returncode: sys.exit('terser: ' + r.stderr[:1500])
    return r.stdout.strip()

DBG = 'dbg' in sys.argv
rd = lambda n: (R / 'src' / n).read_text()
strip = lambda s: s if DBG else re.sub(r'/\*DBG\*/.*?/\*END\*/', '', s, flags=re.S)
chunks = {}
for part in re.split(r'^//@', strip(rd('shaders.glsl')), flags=re.M)[1:]:
    k, body = part.split('\n', 1)
    chunks[k.strip()] = body
gl = glsl_all(chunks)
main = strip(rd('main.js'))
for k, v in gl.items():
    main = main.replace('"$%s$"' % k, json.dumps(v))
assert not re.search(r'"\$\w+\$"', main), 'unreplaced shader placeholder'
music = terser(rd('music.js'), False)
main = terser(main, True)
(R / 'dist').mkdir(exist_ok=True)
html = rd('index.html').strip().replace('/*MUSIC*/', music).replace('/*MAIN*/', main)
if DBG:
    out = pathlib.Path(sys.argv[sys.argv.index('dbg') + 1])
else:
    out = R / 'dist' / NAME
    (R / 'dist' / 'music.min.js').write_text(music)
out.write_text(html)
n = len(html.encode())
print(out.name, n, 'bytes; music', len(music.encode()), '; main', len(main.encode()), '; glsl', sum(len(v) for v in gl.values()),
      '' if DBG else ('| budget OK' if 61000 <= n <= 65536 and len(music.encode()) <= 16384 else '| OUTSIDE 61000..65536 or music > 16384'))
