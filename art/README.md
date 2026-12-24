# 그림을 만든 도구

앱에 들어 있는 그림은 모두 셈해서 그린 것이다(사진 없음, 가져온 그림 없음. 지구와 별은 공개 자료를 쓴다). 여기 있는 것은 그림을 바꾸거나 새 기기 크기를 더할 때만 필요하다. 앱을 고치고 배포하는 데는 쓰지 않는다.

필요한 것: 파이썬 3, `numpy` · `Pillow` · `opencv-python` · `playwright`, 크롬(`CHROME=`으로 자리를 바꿀 수 있음), `gcc`(OpenMP).

| 폴더 | 만드는 것 | 쓰는 법 |
|---|---|---|
| `icon/` | `icons/o-*.png` · `icons/hero.webp` | `python3 glyph.py`(글자를 크롬으로 그림) → `python3 make.py`(유리 고리). 결과는 `/tmp/oreuda-icon`, `OUT=`으로 바꿀 수 있음 |
| `splash/` | `splash/*.png` 19장 | `python3 gen.py`. 기기를 더하려면 `devices.py`에 크기를 넣고, `src/shell.html`의 `apple-touch-startup-image` 줄도 `devices.links()`로 바꾼다. 선 그림은 `art.py`가 찍어 내고 `src/shell.html`의 `.splart` 안에 들어 있다 |
| `bg/` | `bg/space` · `aurora` · `cloud` · `dusk` (`.webp`, `-w`, `-s`) | `./make.sh`(한 장에 몇 분) → `python3 pack.py`. 산 · 구름 · 지구 끝의 능선 위치는 `src/theme.js`의 `RIDGE`에 숫자로 들어 있다 |
| `sky/` | `bg/sky.webp` (북쪽 하늘 3200×3200) | `DATA=자료폴더 python3 prep.py` → `gcc -O3 -march=native -ffast-math -fopenmp sky.c -o sky -lm` → `./sky 3200 > sky.ppm` → webp로 저장 |
| `earth/` | `bg/e/` 96조각(바닷가 · 땅 색 · 도시 불빛) | `DATA=자료폴더 python3 tiles.py` → `DATA=자료폴더 python3 lights.py` |

`icon/` · `splash/` · `bg/`는 2026-12-24에 여기 있는 것으로 다시 만들어 앱의 것과 견줬다. `sky/` · `earth/`는 저장소로 옮긴 뒤 돌려 보지 않았다(확인 필요).

그림을 바꾸면 `sw.js`의 `bg-v1` 숫자를 올려야 쓰던 기기가 새 그림을 받는다.

## 자료 (저장소에 넣지 않았다)

`DATA` 폴더 안에 이렇게 둔다. 이용 조건은 `bg/NOTICE.txt`.

- `bsc/bsc5-short.json` — https://github.com/brettonw/YaleBrightStarCatalog
- `celestial/data/mw.json` — https://github.com/ofrohn/d3-celestial
- `ne/geojson/ne_10m_land.geojson` · `ne_10m_lakes` · `ne_10m_urban_areas` · `ne_10m_populated_places_simple` — Natural Earth 1:10m
- `globe/example/img/earth-blue-marble.jpg` · `earth-night.jpg` — https://github.com/vasturiano/three-globe
