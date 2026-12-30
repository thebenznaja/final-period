#!/bin/sh
# เล่นต่อเนื่องด่าน 1–5 ด้วยเซฟเดียวผ่านรหัสเซฟจริง:  sh tests/full.sh <โฟลเดอร์> <กว้าง> <สูง>   (ACU=.7 ความแม่น  EDU=prim|sec|uni)
O=$1; mkdir -p $O; cd "$(dirname "$0")/.."; P=
for a in 1 2 3 4 5; do
  env ${P:+SAVEIN=$P} SAVEOUT=$O/s$a.txt $( [ $a -gt 1 ] && echo ACT$a=3 ) node tests/play.js $2 $3 $O/a$a > $O/a$a.log 2>&1 || { echo "ด่าน $a ไม่ผ่าน"; tail -4 $O/a$a.log | cut -c1-600; exit 1; }
  P=$O/s$a.txt; echo "ด่าน $a ผ่าน"
done
