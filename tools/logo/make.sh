#!/bin/bash
# Redraws logo.png and the app icons. Needs Chrome. Run from Git Bash: bash tools/logo/make.sh
cd "$(dirname "$0")/../.." && T="$(mktemp -d)" && CH="${CHROME:-/c/Program Files/Google/Chrome/Application/chrome.exe}"
npx esbuild tools/logo/logo.src.js --bundle --outfile="$T/l.js" --log-level=error
echo "<!DOCTYPE html><meta charset=utf-8><style>@font-face{font-family:Baloo;font-weight:800;src:url(data:font/woff2;base64,$(base64 -w0 tools/logo/baloo2-800.woff2))}</style><body><script src=l.js></script>" > "$T/l.html"
U="file:///$(cygpath -m "$T")/l.html"
shot() { "$CH" --headless=new --user-data-dir="$(cygpath -w "$T/$1")" --enable-unsafe-swiftshader --hide-scrollbars --default-background-color=00000000 --window-size=$2 --virtual-time-budget=6000 --screenshot="$(cygpath -w "$T/$1.png")" "$U#$1" >/dev/null 2>&1; }
shot wide 1600,900 & shot icon 1024,1024 & wait
cp "$T/wide.png" "${1:-.}/logo-full.png"; cp "$T/icon.png" "${1:-.}/icon-full.png"; rm -rf "$T"
