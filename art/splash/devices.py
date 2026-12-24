# 아이폰 · 아이패드: (가로, 세로, 배율) — 세로로 든 기준(CSS 픽셀)
PHONES=[(440,956,3),(430,932,3),(428,926,3),(420,912,3),(414,896,3),(414,896,2),(402,874,3),(393,852,3),(390,844,3),(375,812,3),(375,667,2)]
PADS=[(1032,1376,2),(1024,1366,2),(834,1210,2),(834,1194,2),(820,1180,2),(810,1080,2),(768,1024,2),(744,1133,2)]
def items():
    out=[]
    for w,h,d in PHONES: out.append((w,h,d,'portrait'))
    for w,h,d in PADS: out.append((w,h,d,'portrait'))   # 아이패드는 방향 조건을 무시하고 세로 그림을 쓴다(웹킷 버그 241799) → 세로만
    return out
def fname(w,h,d,o): return f'splash/{w}x{h}@{d}{"-l" if o=="landscape" else ""}.png'
def links():
    return '\n'.join(f'<link rel="apple-touch-startup-image" media="screen and (device-width: {w}px) and (device-height: {h}px) and (-webkit-device-pixel-ratio: {d}) and (orientation: {o})" href="{fname(w,h,d,o)}">' for w,h,d,o in items())
