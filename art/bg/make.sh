#!/bin/bash
# 배경 네 장(산 dusk · 구름 위 cloud · 오로라 aurora · 우주 space)을 셈해서 그린다. make.sh [나올 폴더]
# 세로용(t) 1806x3914, 넓은 화면용(w) 3360x3360 → 그다음 pack.py 가 줄여서 bg/ 에 넣는다. 한 장에 몇 분씩 걸린다.
set -e
H=$(cd "$(dirname "$0")" && pwd); O=${1:-/tmp/oreuda-bg}; mkdir -p "$O"
gcc -O3 -march=native -ffast-math -fopenmp "$H/scene.c" -o "$O/scene" -lm
r(){ n=$1; shift; env "$@" "$O/scene" $n 1806 3914 > "$O/$n.t.ppm"; env "$@" "$O/scene" $n 3360 3360 > "$O/$n.w.ppm"; echo "$n 끝"; }
r space A=1
r aurora K7=-20 K8=0 K9=.95
r dusk K0=14 K1=5 K2=.1
r cloud K3=.75 K6=1.2 K4=.04 K5=-.030
