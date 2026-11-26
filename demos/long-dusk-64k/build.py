#!/usr/bin/env python3
"""Build dist/long-dusk-64k.opus-5.5-high.html from src/.

    python3 build.py              -> dist/<name>.html and dist/music.min.js, prints the sizes
    python3 build.py dbg out.html -> a copy that keeps the /*DBG*/.../*END*/ hooks (window.__dbg)

All GLSL sources are minified together with one identifier map (so varyings and the shared
common block agree). Uniforms named u[A-Z]* and the block G keep their names for JS lookups.
JavaScript goes through terser (TERSER=/path/to/terser, default: the copy in underglow-64k).
No packer: the output is plain text.
"""
import re, json, sys, os, subprocess, pathlib, itertools, collections
R = pathlib.Path(__file__).parent
NAME = 'long-dusk-64k.opus-5.5-high.html'
SH = {'COMMON': 'common.glsl', 'FS': 'fs.vert', 'SKY': 'sky.frag', 'TERV': 'ter.vert', 'TERF': 'ter.frag',
      'FLOV': 'flo.vert', 'FLOF': 'flo.frag', 'CAPV': 'cap.vert', 'CAPF': 'cap.frag', 'MEMV': 'mem.vert',
      'MEMF': 'mem.frag', 'PTSV': 'pts.vert', 'PTSF': 'pts.frag', 'BLUR': 'blur.frag', 'POST': 'post.frag'}
KEEP = set("""void float int uint bool vec2 vec3 vec4 mat2 mat3 mat4 ivec2 ivec3 ivec4 uvec2 uvec3 uvec4 uniform in out inout
const if else for while do return break continue discard precision highp mediump lowp sampler2D true false struct
switch case default flat smooth centroid invariant layout location std140 sin cos tan asin acos atan pow exp exp2 log log2
sqrt inversesqrt abs sign floor ceil fract mod min max clamp mix step smoothstep length distance dot cross normalize
reflect refract texture texelFetch textureSize textureLod round trunc transpose inverse dFdx dFdy fwidth
gl_FragCoord gl_Position gl_VertexID gl_InstanceID gl_PointSize gl_PointCoord gl_FrontFacing gl_FragDepth main define
version es G asm class union enum typedef template this goto inline noinline volatile public static extern external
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
        out[key] = ''.join(lines).replace('\n\n', '\n').strip() + '\n'
    return out

def terser(code, top):
    exe = os.environ.get('TERSER') or str(R.parent / 'underglow-64k/node_modules/.bin/terser')
    args = [exe, '--ecma', '2020', '-c', 'passes=3,unsafe=true,unsafe_arrows=true,unsafe_math=true,booleans_as_integers=true,pure_getters=true', '-m'] + (['--toplevel'] if top else [])
    return subprocess.run(args, input=code, capture_output=True, text=True, check=True).stdout.strip()

DBG = 'dbg' in sys.argv
rd = lambda n: (R / 'src' / n).read_text()
strip = lambda s: s if DBG else re.sub(r'/\*DBG\*/.*?/\*END\*/', '', s, flags=re.S)
gl = glsl_all({k: rd(v) for k, v in SH.items()})
main = strip(rd('main.js'))
for k, v in gl.items():
    main = main.replace('"$%s$"' % k, json.dumps(v))
assert '$' not in re.sub(r'`[^`]*`', '', main).replace("'$'", ''), 'unreplaced shader placeholder'
music = terser(rd('music.js'), False)
main = terser(main, True)
(R / 'dist').mkdir(exist_ok=True)
(R / 'dist' / 'music.min.js').write_text(music)
html = rd('index.html').strip().replace('/*MUSIC*/', music).replace('/*MAIN*/', main)
out = pathlib.Path(sys.argv[2]) if DBG else R / 'dist' / NAME
out.write_text(html)
print(out.name, len(html.encode()), 'bytes; music', len(music.encode()), '; main', len(main.encode()), '; glsl', sum(len(v) for v in gl.values()))
