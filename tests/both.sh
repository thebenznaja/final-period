#!/bin/bash
# เล่นอัตโนมัติจนจบด่านพร้อมกันสองขนาดจอ
S=${1:-/tmp/fp-shots}; mkdir -p $S; cd "$(dirname "$0")"
timeout 95 node play.js 1100 720 $S/desk > $S/d.log 2>&1 & a=$!
timeout 95 node play.js 390 780 $S/mob > $S/m.log 2>&1 & b=$!
wait $a; x=$?; wait $b; y=$?
echo "== คอม (exit $x)"; tail -n 14 $S/d.log; echo "== มือถือ (exit $y)"; tail -n 14 $S/m.log
