#!/usr/bin/env python3
"""Build dist/home-made-64k.fable-5.2-high.html from src/.

    python3 build.py              -> dist/<name>.html and dist/music.min.js, prints the sizes
    python3 build.py dbg out.html -> a copy that keeps the /*DBG*/.../*END*/ hooks (window.__dbg)

GLSL is minified here (comments, whitespace, identifiers renamed with one map shared by every shader, so
varyings still link; uniform names quoted in the JavaScript are renamed to match). JavaScript goes through
terser (`npm i` in this folder, or set TERSER=/path/to/terser). No packer: the output is plain text.
"""
import re, json, sys, os, subprocess, pathlib, itertools, collections
R = pathlib.Path(__file__).parent
NAME = 'home-made-64k.fable-5.2-high.html'
TOTAL, MUSIC = 65536, 16384
DBG = 'dbg' in sys.argv
strip = lambda s: s if DBG else re.sub(r'/\*DBG\*/.*?/\*END\*/', '', s, flags=re.S)
src = lambda n: strip((R / 'src' / n).read_text())

KEEP = set("""void float int uint bool vec2 vec3 vec4 mat2 mat3 mat4 ivec2 ivec3 uniform in out inout const if else for while do
return break continue discard precision highp mediump lowp sampler2D sampler2DShadow true false struct flat
sin cos tan asin acos atan pow exp exp2 log log2 sqrt inversesqrt abs sign floor ceil fract mod min max clamp mix step
smoothstep length distance dot cross normalize reflect refract texture texelFetch textureSize round trunc transpose
dFdx dFdy fwidth any all not greaterThan lessThan gl_FragCoord gl_Position gl_VertexID gl_InstanceID main define version es
layout location""".split())

def names():
    al = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
    for n in itertools.count(1):
        for t in itertools.product(al, repeat=n):
            s = ''.join(t)
            if s not in KEEP and not set(s) <= set('xyzwrgbastpq'): yield s

ident = re.compile(r'(?<![\w.])[A-Za-z_]\w*')
def clean(s):
    s = re.sub(r'//[^\n]*', '', s)
    return re.sub(r'/\*.*?\*/', '', s, flags=re.S)

def squeeze(s):
    out = []
    for line in s.split('\n'):
        line = line.strip()
        if not line: continue
        if line.startswith('#'):
            out.append('\n' + re.sub(r'\s+', ' ', line) + '\n')
            continue
        line = re.sub(r'\s+', ' ', line)
        line = re.sub(r' ?([{}()\[\];,=+\-*/<>?:&|!^%]) ?', r'\1', line)
        if out and not out[-1].endswith('\n') and re.match(r'[\w.]', line) and re.search(r'\w$', out[-1]): line = ' ' + line
        out.append(line)
    s = ''.join(out).replace('\n\n', '\n').strip()
    s = re.sub(r'(?<![\w.])0\.(\d)', r'.\1', s)          # 0.5 -> .5
    return re.sub(r'(\d)\.0(?!\d)', r'\1.', s)           # 1.0 -> 1.

# every shader lives in src/shaders.glsl, split by lines of the form  //@NAME ; @COMMON is prepended to the rest
parts, cur = collections.OrderedDict(), None
for line in src('shaders.glsl').split('\n'):
    m = re.match(r'//@(\w+)', line)
    if m: cur = m.group(1); parts[cur] = []
    elif cur: parts[cur].append(line)
parts = {k: clean('\n'.join(v)) for k, v in parts.items()}
freq = collections.Counter(m for s in parts.values() for m in ident.findall(s) if m not in KEEP and not m.startswith('gl_'))
gen = names()
ren = {k: next(gen) for k, _ in freq.most_common()}
if DBG: ren = {k: k for k in ren}
mini = lambda s: squeeze(ident.sub(lambda m: ren.get(m.group(0), m.group(0)), s))

def terser(code, top):
    exe = os.environ.get('TERSER') or str(R / 'node_modules/.bin/terser')
    args = [exe, '--ecma', '2020', '-c', 'passes=3,unsafe=true,unsafe_arrows=true,unsafe_math=true,booleans_as_integers=true,pure_getters=true', '-m'] + (['--toplevel'] if top else [])
    return subprocess.run(args, input=code, capture_output=True, text=True, check=True).stdout.strip()

main = ''.join(src(n) for n in ('gl.js', 'world.js', 'show.js'))
for k, v in parts.items():
    main = main.replace('"$%s$"' % k, json.dumps(mini(v)))
main = re.sub(r"'(u[A-Z]\w*)'", lambda m: "'%s'" % ren.get(m.group(1), m.group(1)), main)   # uniform names
music = src('music.js')
if not DBG:
    music = terser(music, False)
    main = terser(main, True)
(R / 'dist').mkdir(exist_ok=True)
if not DBG: (R / 'dist' / 'music.min.js').write_text(music)
html = src('index.html').strip().replace('/*MUSIC*/', music).replace('/*MAIN*/', main)
out = pathlib.Path(sys.argv[2]) if DBG else R / 'dist' / NAME
out.write_text(html)
n, mu = len(html.encode()), len(music.encode())
print(out.name, n, 'bytes; music', mu, '; main', len(main.encode()), '; free', TOTAL - n)
if not DBG and (n > TOTAL or mu > MUSIC): sys.exit('OVER BUDGET')
