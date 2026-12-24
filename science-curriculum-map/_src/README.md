# 과학 나선 교육과정 지도 원본

이 폴더가 원본이고, 바로 위의 `index.html` 은 여기서 만들어지는 결과물(배포본)이다.
`index.html` 을 직접 고치면 다음 빌드에서 덮인다.

## 고치는 순서

1. 화면은 `app_template.html`, 내용은 `*.json` 을 고친다.
2. `python build.py` 로 `../index.html` 을 다시 만든다.
   배포본을 건드리지 않고 비교만 하려면 `python build.py 다른경로.html`.
3. `검증스크립트/README.md` 의 20개 점검과 `python audit_links.py` 를 돌린다.
4. 전부 통과하면 `index.html` 과 고친 원본을 함께 커밋한다.

## 파일

| 파일 | 내용 |
|---|---|
| `app_template.html` | 화면 코드. `__CURRICULUM_DATA__` 자리에 데이터가 들어간다. |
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

## 이 폴더만으로는 다시 돌릴 수 없는 스크립트

아래는 처음 데이터를 뽑을 때 한 번 쓴 것으로, 입력 파일이 이 폴더에 없다. 기록으로 남겨 둔다.

- `parse_curriculum.py`, `extract_std.py`, `parse_standards.py`: 교육과정 문서와 성취수준 PDF 에서 뽑은 텍스트가 입력이다.
- `parse_contentsystem.py`, `extract_source_index.py`: 별책9 를 변환한 `b9.md` 가 입력이다.
- `apply_idea.py`, `apply_pairs.py`, `apply_pv.py`: 작업 당시의 중간 결과 파일이 입력이다.

## 옮겨 온 기록

2026-12-08 에 `Desktop\dev\apps\과학나선지도_데이터` 에서 옮겨 왔다.
`selfcheck.json` 의 `기환-02`, `기환-03` 두 단원은 옮겨 올 때 배포본보다 옛 내용이어서 배포본에서 되살렸다.
그 뒤 이 폴더에서 빌드한 결과가 배포본과 바이트 단위로 같은 것을 확인했다.
