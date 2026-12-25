# 과학 나선 교육과정 지도 원본

이 폴더가 원본이고, 바로 위의 `index.html` 은 여기서 만들어지는 결과물(배포본)이다.
`index.html` 을 직접 고치면 다음 빌드에서 덮인다.

## 고치는 순서

1. 화면은 `app_template.html`, 내용은 `*.json` 을 고친다.
2. `python build.py` 로 `../index.html` 을 다시 만든다.
   배포본을 건드리지 않고 비교만 하려면 `python build.py 다른경로.html`.
3. `검증스크립트/README.md` 의 23개 점검과 `python audit_links.py` 를 돌린다.
4. 전부 통과하면 `index.html` 과 고친 원본을 함께 커밋한다.

## 파일

| 파일 | 내용 |
|---|---|
| `app_template.html` | 화면 코드. `__CURRICULUM_DATA__` 자리에 데이터가 들어간다. |
| `figs/_kit.js`, `figs/<단원>.js` | 핵심개념 그림. `/*__FIGS__*/` 자리에 들어간다. 아래 「핵심개념 그림」 참고 |
| `icons.svg.html` | 직접 그린 아이콘 모음. `__ICONS__` 자리에 들어간다. 화면에는 이모지를 쓰지 않고 `ico('이름')` 으로 넣는다. `../intro/` 는 쓰는 것만 복사해 두었다 |
| `build.py` | json 을 합쳐 `../index.html` 을 만든다. |
| `curriculum.json` | 108단원 성취기준, 해설, 고려사항, 탐구 활동, 연계 |
| `items_*.json` | 진단 문항과 형성 문항. `con` 은 그 문항이 묻는 핵심개념 (`개념` 또는 `단원id\|개념`) |
| `concepts.json` | 단원별 핵심개념: 이름, 뜻, 다루는 수준, 식, 성취기준. `basis` 는 무엇을 보고 썼는지(교과서, 참고서, 성취기준) |
| `concept_link.json` | 연결마다 이어지는 핵심개념의 짝 (`앞단원\|뒤단원`). 이름은 `concepts.json` 과 글자까지 같아야 하고, 다르면 빌드가 멈춘다 |
| `links.json`, `pair_link.json`, `link_add.json`, `insights.json` | 단원 사이 연결과 그 설명 |
| `standards.json` | 성취수준 A~E |
| `content.json` | 도입 발문, 실생활 예시 |
| `selfcheck.json`, `tamgu_link.json`, `limits_override.json` | 학생 자가 점검, 탐구 근거, 범위 보정 |
| `contentsystem.json`, `idea_link.json`, `pv_link.json`, `evaluation.json` | 내용 체계, 핵심 아이디어, 과정·기능과 가치·태도, 평가 지침 |
| `source_*.json`, `coverage_*.json`, `cs_source.txt` | 문서 대비 반영률 점검의 재료 |
| `연계_검토.md` | 전공 검토용으로 뽑은 연결 목록 (`extract_links.py` 가 만든다) |
| `검증스크립트/` | 브라우저 없이 node 로 돌리는 점검 |

## 핵심개념 그림

중학교와 고등학교 핵심개념 494개에 그림, 움직임, 조절 그림을 하나씩 붙인다. 초등은 하지 않는다. 2026-12-25 기준으로 중학교 23단원 143개, 고1 6단원 40개, 물리학 3단원 21개, 화학 4단원 28개, 생명과학 3단원 21개, 지구과학 3단원 21개, 고2~3 선택 과목 34단원 220개를 만들어 76단원 494개가 모두 있다.
단원마다 `figs/<단원 id>.js` 를 하나 만들고 `fig(단원, 핵심개념 이름, {...})` 을 핵심개념 수만큼 적는다. 이름은 `concepts.json` 과 글자까지 같아야 한다.

- `draw(v, t)` 는 조절값과 시각만 보고 SVG 글자를 돌려준다. 바깥 상태를 쓰지 않아야 `chk_fig.js` 가 모든 경우를 그려 볼 수 있다.
- 가로는 360 이고 글자는 13 이상이다. 휴대폰에서 11px 남짓이 되기 때문이다.
- `concepts.json` 의 `how`(다루는 범위)를 넘지 않는다. 뒤 학년 낱말을 그림에 쓰지 않는다.
- 교과서 그림을 따라 그리지 않는다. 지어낸 값은 결과 문장에 예시라고 적는다.
- 한 단원을 시작하면 그 단원의 핵심개념을 모두 만든다. 일부만 있으면 검사가 실패한다.

## 안내 보기

첫 화면에서 영역을 고르면 화면을 차례로 눌러 가며 한 단원을 보여 준다. `app_template.html` 의 `tourSteps()` 가 걸음을 만든다.

- 설명 글은 따로 써 두지 않고 `concepts.json`, `concept_link.json`, 범위 문장에서 가져온다. 데이터를 고치면 안내도 바뀐다.
- 영역마다 처음 보여 주는 단원은 `TOUR_UNIT` 에 있다. 앞뒤 단원과 범위 문장이 모두 있는 중학교 단원이어야 한다.
- 주소 `#tour=energy` 또는 `#tour=m13-05` 로 바로 연다.

## 이 폴더만으로는 다시 돌릴 수 없는 스크립트

아래는 처음 데이터를 뽑을 때 한 번 쓴 것으로, 입력 파일이 이 폴더에 없다. 기록으로 남겨 둔다.

- `parse_curriculum.py`, `extract_std.py`, `parse_standards.py`: 교육과정 문서와 성취수준 PDF 에서 뽑은 텍스트가 입력이다.
- `parse_contentsystem.py`, `extract_source_index.py`: 별책9 를 변환한 `b9.md` 가 입력이다.
- `apply_idea.py`, `apply_pairs.py`, `apply_pv.py`: 작업 당시의 중간 결과 파일이 입력이다.

## 옮겨 온 기록

2026-12-08 에 `Desktop\dev\apps\과학나선지도_데이터` 에서 옮겨 왔다.
`selfcheck.json` 의 `기환-02`, `기환-03` 두 단원은 옮겨 올 때 배포본보다 옛 내용이어서 배포본에서 되살렸다.
그 뒤 이 폴더에서 빌드한 결과가 배포본과 바이트 단위로 같은 것을 확인했다.

## 닫아 둔 페이지

`../about/`(소개, 함께 만들기)은 2026-12-25에 닫았다. 지금은 안내 문장과 지도 링크만 있다. 다시 열 때는 `git show f5cbf5f:science-curriculum-map/about/index.html` 로 원래 페이지를 되돌리고, 같은 커밋의 `app_template.html` 에서 `about/` 링크 두 곳(위쪽 「소개」 버튼, 첫 화면 아래 링크)을 되살린다.

단원 화면 아래의 「이 단원에 기여하기」 카드도 같은 날 숨겼다. `app_template.html` 의 `CONTRIB.open` 을 `true` 로 바꾸면 다시 나온다.
