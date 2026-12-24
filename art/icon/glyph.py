# F1 글자(르 · 산비탈 · ㄷ · 바늘)만 투명 바탕 PNG로
import json,math,sys
from playwright.sync_api import sync_playwright
import os; H=os.path.dirname(os.path.abspath(__file__)); G=json.load(open(H+'/geom.json'))
SL=11
def P(a,r): t=math.radians(90-a);return (50+r*math.cos(t),50-r*math.sin(t))
f=lambda p:f'{p[0]:.2f} {p[1]:.2f}'
def line(a,b,col,sw): return f'<line x1="{a[0]:.2f}" y1="{a[1]:.2f}" x2="{b[0]:.2f}" y2="{b[1]:.2f}" stroke="{col}" stroke-width="{sw}" stroke-linecap="round"/>'
def poly(pts,col,sw): return '<path d="M'+' L'.join(f(p) for p in pts)+f'" fill="none" stroke="{col}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"/>'
def glyph(mcol='#FFFFFF',ink='#FFFFFF',yel='#FFD98A',win=33.6,sw=1.0,ridge=True,fade=True):
    s=f'<defs><clipPath id="w"><circle cx="50" cy="50" r="{win}"/></clipPath><linearGradient id="mt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9DF7DC"/><stop offset="1" stop-color="#5FD6E6"/></linearGradient></defs>'
    far,P1,S,P2,rfl=G['far'],G['P1'],G['S'],G['P2'],G['rfl']
    rid=f'M{f(far)} L{f(P1)} Q{f(S)} {f(P2)} L{f(rfl)}'
    if fade: s=s.replace('</defs>','<radialGradient id="fd" gradientUnits="userSpaceOnUse" cx="50" cy="50" r="33"><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><mask id="fm"><rect width="100" height="100" fill="url(#fd)"/></mask></defs>')
    if ridge: s+=f'<path clip-path="url(#w)" {"mask=\"url(#fm)\"" if fade else ""} d="{rid}" fill="none" stroke="{mcol}" stroke-width="{3.8*sw}" stroke-linecap="round" stroke-linejoin="round"/>'
    s+=poly(G['RL'],mcol,4.1*sw)
    t=math.tan(math.radians(SL));x0,y0,w,h=37,36,8.2,15
    k=lambda x,y:(x+(y0+h/2-y)*t,y)
    s+=poly([k(x0+w,y0),k(x0,y0),k(x0,y0+h),k(x0+w+1,y0+h)],ink,4.5*sw)
    s+=line(P(SL,-0.01),P(SL,29),ink,4.5*sw)+line(P(180+SL,0),P(180+SL,8.5),ink,4.5*sw)
    s+=line(P(62,0),P(62,13),yel,3.2*sw)+f'<circle cx="50" cy="50" r="2.6" fill="{yel}"/>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%">{s}</svg>'
def render(svg,path,n=1024):
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'));pg=b.new_page(viewport={"width":n,"height":n})
        pg.set_content(f'<html><body style="margin:0;background:transparent">{svg}</body></html>');pg.wait_for_timeout(100)
        pg.screenshot(path=path,omit_background=True);b.close()
def glyph_small(mcol='url(#mt)',ink='#FFFFFF',yel='#FFD98A',win=33.6):
    s=f'<defs><clipPath id="w"><circle cx="50" cy="50" r="{win}"/></clipPath><linearGradient id="mt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9DF7DC"/><stop offset="1" stop-color="#5FD6E6"/></linearGradient></defs>'
    far,P1,S,P2,rfl=G['far'],G['P1'],G['S'],G['P2'],G['rfl']
    rid=f'M{f(far)} L{f(P1)} Q{f(S)} {f(P2)} L{f(rfl)}'
    s+=f'<path clip-path="url(#w)" d="{rid}" fill="none" stroke="{mcol}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'
    s+=line(P(SL,-0.01),P(SL,27),ink,7.5)+line(P(62,0),P(62,14),yel,6)+f'<circle cx="50" cy="50" r="4.4" fill="{yel}"/>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%">{s}</svg>'
if __name__=='__main__':
    O=os.environ.get('OUT','/tmp/oreuda-icon'); os.makedirs(O,exist_ok=True); render(glyph(mcol='url(#mt)',sw=1.2),O+'/g2k.png',2048);render(glyph_small(),O+'/gsmall.png',1024);print('ok',O)
