#!/bin/sh
# แพ็กภาพทุกชุดตามลำดับที่ถูกต้อง (pack.py ล้างของเก่าก่อน จึงต้องรันครบชุด):  sh art/pack_all.sh
cd "$(dirname "$0")/.." && python3 art/pack.py && python3 art/pack_sum.py && python3 art/pack_pose.py && python3 art/pack_burst.py && python3 art/pack_shade.py && python3 art/pack_stand.py
