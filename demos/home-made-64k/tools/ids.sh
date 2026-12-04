#!/bin/sh
# ids.sh <dbg.html> <bar>... : compact material-id map plus exposure and frame time
f=$1; shift
for t in "$@"; do
node "$(dirname $0)/probe.mjs" $f "(()=>{const r=__dbg.go($t),i=__dbg.ids(${COLS:-76},${ROWS:-19}),l=__dbg.lum(4,2);return 'bar $t cnt '+r.cnt.join(',')+' eye '+r.eye.map(v=>v.toFixed(1))+' tgt '+r.tgt.map(v=>v.toFixed(1))+' lum '+[l.p5,l.p50,l.p95,l.p99]+' ms '+__dbg.time($t,10).toFixed(1)+' notes '+JSON.stringify(__dbg.notes())+'\n'+i})()"
done
