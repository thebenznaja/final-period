#!/bin/sh
# รวมเฉพาะไฟล์ที่ใช้เล่นเกมไว้ในโฟลเดอร์เดียวสำหรับ GitHub Pages: sh tools/site.sh [ปลายทาง]
set -eu
cd "$(dirname "$0")/.."
out="${1:-_site}"
mkdir -p "$out/fx"
cp index.html "$out/"
cp -r css js assets music "$out/"
cp fx/tex.webp "$out/fx/"
for f in $(grep -o 'src="fx/[^"]*"' index.html | cut -d'"' -f2); do cp "$f" "$out/fx/"; done
