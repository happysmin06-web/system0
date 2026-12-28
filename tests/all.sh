#!/bin/bash
# 기능 시험 전체를 둘로 나눠 함께 돌린다(코어 둘에서 10분쯤). 결과: /tmp/oreuda-a.txt · /tmp/oreuda-b.txt
cd "$(dirname "$0")" || exit 1
export PYTHONDONTWRITEBYTECODE=1
A=onboard,today,frame,cal,big,rec,runs,chk,learn,briefsec,glancesec,lifefix,talksec,fix901,caltab,livesec,tab101,coach101,run1012,cmp102,glass105,bg106,wk107,span108,fx109,pet1161,pet1180,cat1200,night1201,visit1210,pet1140
B=clk1011,spl1012,hr1013,spl1013,mtn1013,sky1014,rise1014,hold1015,fast1110,live1120,drop1100,bg1100,read1015,chip1014,trk1014,plan10,sets,deletes,fix87,sbar,glass,zoomfix,wxsec,settings,layout,egg1130,pet1150,face1160,pet1170,grow1220
python3 ui7.py $A 8821 > /tmp/oreuda-a.txt 2>&1 & a=$!
python3 ui7.py $B 8822 > /tmp/oreuda-b.txt 2>&1 & b=$!
wait $a $b
grep -h '^FAIL\|^ERR\|^checks' /tmp/oreuda-a.txt /tmp/oreuda-b.txt
