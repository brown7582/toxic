# toxic

브라운동물병원 진료용 개·고양이 중독·이물 참고표입니다. 독성 물질과 병원에서 자주 꺼내는 이물(뼈, 양말, 끈, 씨, 꼬치, 자석, 전지 등)을 함께 다룹니다. 항목마다 위험 기준, 해독제, 병기별 경과, 시간축, 처치 방향, 검사와 시기, 자세히 보기(기전·체내 동태·진단·예후), 보호자가 문진표에 적을 법한 한글 검색어를 담았습니다. 용량 환산이 필요한 항목에는 체중과 먹은 양을 넣는 계산기가 있고, 위험 기준 눈금(증상선·LD50선)에 환자 수치를 표시합니다. 처치 방향의 약 이름에는 원내 보유 여부를 밑줄 색으로 표시합니다(초록 = 있음, 보라 = 없음).

의학 용어는 영어로 쓰고 한글 음차를 옆에 작고 흐리게 붙입니다(예: methylxanthine 메틸잔틴).

`index.html` 하나를 브라우저로 열면 됩니다.

## 출처 원칙

- 수치와 처치는 출처 원문을 그대로 옮깁니다. 원문에 없는 내용은 "원문에 없음"으로 두고 채워 넣지 않습니다.
- 쓰는 출처: MSD 수의매뉴얼(전문가판 위주), ASPCA 동물중독관리센터, Pet Poison Helpline, 피어리뷰 논문, 수의 전문지(Clinician's Brief, dvm360), 국내 약 성분은 약학정보원.
- 쓰지 않는 출처: 지자체 웹진, 잡지·업계 기사, 동물병원 보호자용 안내문.
- 출처 목록은 `data/sources.js` 에 있습니다.

## 구성

| 위치 | 내용 |
|---|---|
| `index.html` | 진료용 페이지 (`tools/build.js` 로 만든 결과물) |
| `data/substances.js` | 물질 목록, 분류, 종, 위험도, 위험 기준, 보호자 검색어 |
| `data/clinical.js` | 처치 방향, 해독제, 타임라인 메모, 검사와 시기 |
| `data/detail.js` | 자세히 보기: 기전, 체내 동태, 진단·감별, 예후 |
| `data/phases.js` | 병기별 경과 |
| `data/timeline.js` | 시간축 그림의 막대(구토 유도 시간, 증상, 장기 손상, 검사 시점) |
| `data/sources.js` | 출처 목록 |
| `data/false-positives.js` | 다른 말과 겹쳐 오탐이 날 수 있는 검색어 |
| `data/calculator.js` | 용량 계산기: 제품별 함량, 출처 기준선(증상·LD50). LD100은 넣지 않음 |
| `data/glossary.js` | 한글 음차 → 영어 표기 (화면에 영어 + 작은 한글로 표시) |
| `data/clinic-stock.js` | 병원 상비약(있음·없음·향정)과 없는 약(diazepam, apomorphine) 대신 쓸 방법 |
| `tools/build.js` | data 를 읽어 index.html 을 만듦 |
| `tools/check-munjin.js` | 보호자 검색어가 munjin 문진표 규칙에 걸리는지 점검 |

## 업데이트 방법

1. `data/` 의 해당 파일을 고칩니다. 항목을 추가할 때는 `substances.js`, `clinical.js`, `timeline.js` 에 같은 이름으로 넣습니다. 계산기가 필요하면 `calculator.js` 에도 같은 이름으로 넣습니다. 병원에 약이 새로 들어오면 `clinic-stock.js` 의 have 에 한글 표기를 추가합니다.
2. munjin 저장소를 옆에 받아 두고 페이지를 다시 만듭니다.

```
node tools/build.js ../munjin/gi/index.html
```

3. 문진표 검색어 점검만 따로 볼 때:

```
node tools/check-munjin.js ../munjin/gi/index.html
```

munjin 은 읽기만 하고 고치지 않습니다.
