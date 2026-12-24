"""시험 도구가 함께 쓰는 것: 앱 폴더 · 크롬 자리 · 견본 기록(모두 지어낸 값)

환경 변수로 바꿀 수 있다.
  APPDIR  시험할 앱 폴더 (기본: 이 저장소)
  CHROME  크롬 실행 파일 (기본: /usr/bin/google-chrome)
  SHOTS   화면을 찍어 둘 폴더 (기본: /tmp/oreuda-shots)
"""
import json
import os
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
APP = Path(os.environ.get("APPDIR", ROOT)).resolve()
CHROME = os.environ.get("CHROME", "/usr/bin/google-chrome")
OUT = Path(os.environ.get("SHOTS", "/tmp/oreuda-shots"))
OUT.mkdir(parents=True, exist_ok=True)


def sample():
    """시계 친구 · 홈 화면 앱 시험이 쓰는 견본 기록 (2026년 12월 23일 기준)"""
    return json.loads((HERE / "sample.json").read_text(encoding="utf-8"))
