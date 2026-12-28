#!/usr/bin/env python3
"""src/ 의 조각을 묶어 앱 한 장(index.html)을 만든다. 설치할 것 없음(파이썬 3만 있으면 됨).

  python3 build.py          index.html 을 새로 쓴다
  python3 build.py --check  지금 index.html 이 src/ 와 똑같은지만 본다(쓰지 않음)

판을 올릴 땐 src/core.js 의 VER 와 sw.js 의 V 를 함께 올린다. 둘이 다르면 멈춘다.
"""
import os, re, shutil, subprocess, sys, tempfile
B = os.path.dirname(os.path.abspath(__file__))
rd = lambda p: open(os.path.join(B, p), encoding='utf-8').read()
# 묶는 순서. 뒤 파일이 앞 파일의 것을 쓴다
ORDER = ['core', 'wx', 'glass', 'views', 'big', 'rec', 'coach', 'str', 'grow', 'talk', 'live', 'learn', 'sheets', 'theme', 'earth', 'sky', 'drop', 'fps', 'egg',
         'lex', 'ask', 'answer', 'pet', 'scene', 'doll', 'sport', 'prank', 'explore', 'cat', 'goat', 'help', 'boot']
left = {f[:-3] for f in os.listdir(os.path.join(B, 'src')) if f.endswith('.js')} - set(ORDER) - {'hol'}
assert not left, 'ORDER 에 없는 파일: ' + str(left)
js = '\n'.join(rd('src/' + f + '.js') for f in ORDER).replace('/*HOL*/', rd('src/hol.js').rstrip('\n'))   # hol.js = 공휴일 표
# 맨 바깥에 같은 이름이 두 번 나오면 뒤엣것이 앞엣것을 말없이 덮는다: 묶기 전에 막는다
seen = {}
for m in re.finditer(r'^(?:async )?function (\w+)|^(?:const|let|var) (\w+)', js, re.M):
    n = m.group(1) or m.group(2); seen[n] = seen.get(n, 0) + 1
dup = [k for k, v in seen.items() if v > 1]
assert not dup, '겹친 이름 ' + str(dup)
ver = re.search(r"const VER='([\d.]+)'", js).group(1); sw = re.search(r"const V = 'system-v([\d.]+)'", rd('sw.js')).group(1)
assert ver == sw, f'판 번호가 다름: core.js {ver} · sw.js {sw}'
if shutil.which('node'):   # 문법 확인(있을 때만)
    with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf-8') as t: t.write(js)
    r = subprocess.run(['node', '--check', t.name], capture_output=True, text=True); os.unlink(t.name)
    assert r.returncode == 0, r.stderr[:800]
out = rd('src/shell.html').replace('/*CSS*/', rd('src/style.css')).replace('/*JS*/', js); dst = os.path.join(B, 'index.html')
if '--check' in sys.argv:
    same = os.path.exists(dst) and rd('index.html') == out; print(ver, '같음' if same else '다름: python3 build.py 로 다시 묶어야 함'); sys.exit(0 if same else 1)
open(dst + '.tmp', 'w', encoding='utf-8').write(out); os.replace(dst + '.tmp', dst); print(ver, len(out), '자')
