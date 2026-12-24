# 여는 화면 바탕 그림(운동 종목 그림과 같은 선 그림): 유리 시계가 앉은 산꼭대기를 둘러싼 등고선 · 오늘에서 목표까지 오르는 점선 길 · 별 몇 개
# 단위 = vmin(가운데 = 시계 중심). 유리 고리 반지름은 23.6vmin
import math
def wob(r0,amp,ph,dy):
    pts=[]
    for i in range(0,360,6):
        t=math.radians(i)
        k=1+amp*(0.50*math.sin(2*t+ph)+0.30*math.sin(3*t+ph*1.7)+0.14*math.sin(5*t+ph*0.6)+0.06*math.sin(7*t+ph*2.3))
        r=r0*k
        x=r*math.cos(t);y=r*math.sin(t)*1.04+dy*(1+math.sin(t))/2
        pts.append((x,y))
    # 닫힌 부드러운 곡선(캣멀롬 → 베지에)
    n=len(pts);d=f'M{pts[0][0]:.1f} {pts[0][1]:.1f}'
    for i in range(n):
        p0,p1,p2,p3=pts[(i-1)%n],pts[i],pts[(i+1)%n],pts[(i+2)%n]
        c1=(p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6);c2=(p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6)
        d+=f'C{c1[0]:.1f} {c1[1]:.1f} {c2[0]:.1f} {c2[1]:.1f} {p2[0]:.1f} {p2[1]:.1f}'
    return d+'Z'
def smooth(pts):
    d=f'M{pts[0][0]:.1f} {pts[0][1]:.1f}';n=len(pts)
    for i in range(n-1):
        p0=pts[max(i-1,0)];p1=pts[i];p2=pts[i+1];p3=pts[min(i+2,n-1)]
        c1=(p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6);c2=(p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6)
        d+=f'C{c1[0]:.1f} {c1[1]:.1f} {c2[0]:.1f} {c2[1]:.1f} {p2[0]:.1f} {p2[1]:.1f}'
    return d
rings=[(31,.04,.4,3),(41,.07,1.3,8),(53,.09,2.1,15),(68,.12,2.9,24),(86,.14,3.6,35),(108,.16,4.4,48),(135,.17,5.2,64),(168,.18,6.1,84)]
s=''
for i,(r0,a,ph,dy) in enumerate(rings):
    s+=f'<path class="{"c t" if i%2 else "c"}" d="{wob(r0,a,ph,dy)}"/>'
# 길: 화면 아래(오늘)에서 지그재그로 올라 유리 시계 밑(목표)에 닿는다
trail=[(-30,190),(-6,160),(-26,134),(4,110),(-14,88),(8,68),(-4,50),(0,32)]
s+=f'<path class="o" d="{smooth(trail)}"/>'
for (x,y),rr in zip(trail[1:-1:2],(1.1,1.2,1.3)):
    s+=f'<circle class="g" cx="{x}" cy="{y}" r="{rr}"/>'
# 별(운동 종목 그림의 반짝이처럼)
def spark(x,y,r):
    return f'<path class="g" d="M{x} {y-r} Q{x} {y} {x+r} {y} Q{x} {y} {x} {y+r} Q{x} {y} {x-r} {y} Q{x} {y} {x} {y-r} Z"/>'
for x,y,r in ((-62,-78,3.0),(58,-96,2.2),(84,-44,1.7),(-86,-30,2.0),(28,-124,1.6)):
    s+=spark(x,y,r)
print(s)   # shell.html 의 .splart 안에 들어 있는 선 그림
