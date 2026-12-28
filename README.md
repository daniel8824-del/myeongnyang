# 명량 해전

1597년 9월 16일, 열세 척으로 울돌목 어귀를 지킨 날을 열여섯 장면으로 되살린 학습 시뮬레이션입니다.

**[바로 열기](https://daniel8824-del.github.io/myeongnyang/)** (윈도우와 맥의 크롬, 엣지, 사파리)

![명량 해전 첫 화면](docs/1.jpg)

![달밤에 떠나는 판옥선](docs/2.jpg)

![물살이 돌아선 뒤 조선 배들이 나아가는 장면](docs/3.jpg)

## 해 볼 수 있는 것

- 난중일기의 순서를 따라 장면을 넘기며 봅니다.
- 해전 장면의 바다에는 물살 화살표가 흐르고, 지도 아래의 곡선에서 물이 언제 돌아섰는지 봅니다. 때와 물살은 한 연구가 계산한 값을 따른 어림입니다.
- 그날의 시각과 배 수를 바꿔 물살의 세기가 달라지는 것을 보고, 길목에 몇 척이 나란히 설 수 있는지 셈합니다.
- 「소리 켜기」를 누르면 바다와 노, 총통 소리가 나고, 여덟째 장면에서는 나팔이, 열넷째 장면에서는 북이 울립니다. 처음에는 꺼져 있습니다.
- 「어디까지 사실일까요?」에서 기록에 있는 것과 짐작한 것을 나누어 봅니다.

## 내려받아 열기

1. 이 쪽 위의 초록색 **Code** 단추를 누르고 **Download ZIP** 을 고릅니다.
2. 받은 압축을 풉니다. 윈도우는 파일을 오른쪽 단추로 눌러 **압축 풀기**, 맥은 두 번 누르면 됩니다.
3. 풀린 폴더에서 `index.html` 을 두 번 누릅니다. 설치할 것이 없습니다.

폴더 안의 파일들은 함께 있어야 합니다. `index.html` 만 따로 꺼내면 열리지 않습니다.

## 고쳐 보기

그림과 움직임을 만드는 코드는 `source/src` 에 있습니다. [Node.js](https://nodejs.org) 를 설치한 뒤 이 폴더에서 아래를 차례로 칩니다.

```
cd source
npm install
npm run build
```

클로드 같은 AI에게 이 저장소의 주소를 주고 부탁해도 됩니다.

> 이 저장소를 읽고, 물살의 세기를 정하는 곳이 어디인지 쉬운 말로 알려줘.

| 파일 | 하는 일 |
|---|---|
| `src/battle.js` | 장면의 차례와 카메라 |
| `src/ships.js` | 판옥선과 일본 배의 모양 |
| `src/ocean.js` | 바다의 물결 |
| `src/main.js` | 화면의 단추와 조절기, 계산 결과 |
| `src/tide.js` | 해전 장면의 물살 화살표와 곡선 |
| `src/lab.js` | 값을 바꿔 볼 때의 배 자리와 그림 |
| `src/sound.js` | 소리(녹음이 아니라 셈으로 만든 것) |
| `src/config.js` | 배 크기, 물길 폭 같은 숫자 |

## 이용 조건

- **코드**: MIT. 자유롭게 쓰고 고칠 수 있습니다. [LICENSE](LICENSE)
- **땅 모양**: © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). 자료는 `source/src/terrain.data.js`
- **땅의 높낮이**: AWS Terrain Tiles(SRTM, GMTED2010), U.S. Geological Survey
- **3D 화면**: [three.js](https://threejs.org), MIT

배가 있던 자리와 줄 모양, 소리의 음색은 짐작입니다. 땅은 1597년이 아니라 지금의 지도로 그렸습니다.
