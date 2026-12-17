# 1-1. 반응형 포트폴리오 웹사이트

순수 **HTML · CSS · JavaScript**만으로 만든 JiNS의 자기소개 포트폴리오입니다.
"사용자 이벤트 → 상태 변경 → 화면 업데이트" 흐름을 직접 구현하는 것이 목표입니다.

- **배포 URL**: https://jins03.github.io/1-1/
- **저장소**: https://github.com/JiNS03/1-1

## 과제 목표

외부 프레임워크 없이 HTML · CSS · JavaScript만으로 **반응형 포트폴리오 1개**를 만들고, React의 바탕이 되는 DOM 조작 · 이벤트 · 비동기 처리를 직접 익힌다.

**완성 목표**: 반응형 레이아웃(모바일 · 태블릿 · 데스크톱) · 인터랙티브 UI(다크 모드, 햄버거 메뉴, 부드러운 스크롤, 스크롤 애니메이션, 폼 검증) · GitHub API 연동(로딩 · 에러 · 빈 상태) · 다크 모드 유지(localStorage) · GitHub Pages 배포

| 학습 목표 | 이 프로젝트에서는 |
|---|---|
| 시맨틱 태그를 왜 쓰고, 섹션을 어떤 기준으로 나눴는지 | `header` `nav` `main` `section` `article` `footer`로 의미를 드러내고, 섹션은 방문자가 궁금해할 **주제 단위**(소개 · 대표작 · 기술 · 프로젝트 · 연락)로 나눔 |
| Flexbox와 Grid의 차이, 언제 무엇을 쓰는지 | 한 줄로 늘어놓는 **1차원**(네비게이션)은 Flexbox, 행 · 열이 있는 **2차원**(프로젝트 카드, 기술 2×2)은 Grid |
| `querySelector` → `addEventListener` 흐름 | 요소를 고르고 이벤트를 연결해 상태를 바꾸는 코드를 기능별 파일(`js/features/`)로 분리. 나중에 그려지는 링크는 이벤트 위임으로 처리 |
| 화살표 함수 · 구조분해 할당 · `map` / `filter`를 어디에 썼는지 | 저장소 목록 → 카드 HTML 변환에 `map`, 언어 필터 · 연습용 저장소 제외에 `filter`, API 응답 · 상태에서 필요한 값만 꺼낼 때 구조분해 |
| `fetch` + `async/await`, 로딩 · 에러 · 성공 표시 | `try/catch`로 에러 종류(한도 초과 · 시간 초과 · 네트워크 등)를 나눠 스피너 → 카드 / 에러 + 재시도 / 빈 상태 메시지로 표시 |
| 이벤트 → 상태 변경 → DOM 업데이트 연결 | 작은 store(`js/core/store.js`)에 상태를 모으고, 상태가 바뀌면 화면을 다시 그림 (아래 [상태 → 렌더링 흐름](#상태--렌더링-흐름) 참고) |

## 스크린샷

### 데스크톱 (1440px)

| Hero | About |
|:---:|:---:|
| <img src="docs/desktop-hero.png" alt="데스크톱 Hero"> | <img src="docs/desktop-about.png" alt="데스크톱 About"> |
| **대표작 · CareBridge** | **대표작 · 나루** |
| <img src="docs/featured-carebridge.png" alt="대표작 CareBridge"> | <img src="docs/featured-naru.png" alt="대표작 나루"> |
| **Skills** | **Projects** |
| <img src="docs/desktop-skills.png" alt="데스크톱 Skills"> | <img src="docs/desktop-projects.png" alt="데스크톱 Projects"> |
| **Contact** | **Codyssey Journey** |
| <img src="docs/desktop-contact.png" alt="데스크톱 Contact"> | <img src="docs/desktop-journey.png" alt="Codyssey Journey"> |

### 모바일 (390px)

| Hero | 햄버거 메뉴 | About | Projects | Contact |
|:---:|:---:|:---:|:---:|:---:|
| <img src="docs/mobile-hero.png" width="150" alt="모바일 Hero"> | <img src="docs/mobile-menu.png" width="150" alt="모바일 햄버거 메뉴"> | <img src="docs/mobile-about.png" width="150" alt="모바일 About"> | <img src="docs/mobile-projects.png" width="150" alt="모바일 Projects"> | <img src="docs/mobile-contact.png" width="150" alt="모바일 Contact"> |

### 다크 모드

| Hero | Projects |
|:---:|:---:|
| <img src="docs/dark-hero.png" alt="다크 모드 Hero"> | <img src="docs/dark-projects.png" alt="다크 모드 Projects"> |

### Projects 상태별 UI

| 로딩 | 에러 (403) | 빈 상태 |
|:---:|:---:|:---:|
| <img src="docs/state-loading.png" alt="로딩 상태"> | <img src="docs/state-error.png" alt="에러 상태"> | <img src="docs/state-empty.png" alt="빈 상태"> |

## 사용 기술

- **HTML5**: 시맨틱 태그 (`header` `nav` `main` `section` `article` `footer`)
- **CSS3**: CSS 변수, Flexbox, Grid, 미디어 쿼리 (모바일 퍼스트)
- **JavaScript (ES6+)**: DOM 조작, 이벤트, `fetch` + `async/await`, Intersection Observer, localStorage
- 허용된 외부 리소스만 사용: Google Fonts (Noto Sans KR, JetBrains Mono), Font Awesome 아이콘
- 개발 환경: VS Code + Live Server (`.vscode/`에 추천 확장·포트 설정)

## 폴더 구조

역할마다 파일을 나눴습니다. 한 파일은 한 가지 일만 합니다.

```
1-1/
├── index.html              # 시맨틱 마크업 (Hero · 소개 · Codyssey Journey · 대표작 · 기술 · 프로젝트 · 연락 · Footer)
├── css/
│   ├── style.css           # 진입점: 아래 파일을 순서대로 @import
│   ├── tokens.css          # CSS 변수 (라이트 / [data-theme="dark"] / 언어 색)
│   ├── base.css            # 리셋, 접근성, 공용 애니메이션
│   ├── components.css      # 재사용 조각: .card .btn .chips .badge .status .field
│   ├── layout.css          # 컨테이너, 헤더·네비(Flex), 섹션 틀, 푸터
│   ├── sections/           # 섹션별 스타일 (hero, stats, about, journey, featured, skills, projects, contact)
│   └── noscript.css        # JS가 꺼졌을 때 대체 스타일
├── js/
│   ├── main.js             # 진입점: store 생성 → 기능 초기화
│   ├── config.js           # 기준값 (60px, 300px, 0.2, 캐시 10분 ...)
│   ├── state.js            # 앱 상태의 초기 모양
│   ├── core/               # store (상태 관리), DOM 도우미
│   ├── api/                # GitHub · 폼 전송: 네트워크만 담당
│   ├── domain/             # 데이터 가공 · 유효성 검사: 순수 함수 (테스트 대상)
│   ├── components/         # HTML 템플릿 함수 (카드, 필터, 상태 화면, 타임라인)
│   ├── features/           # 이벤트 → 상태 → 렌더를 잇는 기능 단위
│   └── utils/              # 날짜 포맷, 안전한 저장소, HTML 이스케이프
├── data/
│   ├── journey.json           # Codyssey 단계 · 미션 · 태그 (Codyssey 작업물 목록의 기준)
│   └── private-projects.json  # 비공개 저장소 소개 (직접 작성, 코드 수정 없이 이 파일만 고치면 반영)
├── .github/workflows/pages.yml  # 배포: 테스트 → 실제 이름 · 사진 넣기(Secrets) → GitHub Pages
├── scripts/
│   └── inject-profile.mjs  # 배포할 때만 data-profile 표시 지점을 실제 값으로 교체
├── server/
│   └── contact-mail.gs     # 메일 발송용 Google Apps Script (script.google.com에 배포, 사이트는 /exec 주소만 앎)
├── tests/                  # Node 내장 테스트 (node --test)
├── images/ · docs/         # 아바타·파비콘 / README 스크린샷
└── package.json            # npm test 스크립트만 (외부 라이브러리 없음)
```

**의존 방향은 한쪽으로만 흐릅니다.** `features` → `components` · `domain` · `api` → `utils` 순서입니다. `domain`과 `utils`는 DOM을 모르기 때문에 브라우저 없이 테스트할 수 있습니다.

## 설계 기준

| 항목 | 기준 |
|---|---|
| 네비게이션 | **Flexbox** (로고 왼쪽, 메뉴 오른쪽). 한 줄로 늘어놓는 1차원 배치라서 Flex를 선택 |
| 프로젝트 카드 | **Grid** `repeat(auto-fit, minmax(260px, 1fr))`. 행·열 2차원 배치라서 Grid를 선택 |
| 브레이크포인트 | 기본 = 모바일, **768px** = 태블릿 (메뉴 펼침, 햄버거 숨김), **1024px** = 데스크톱 |
| 네비게이션 배경 변경 | 스크롤 **60px** 이상 |
| 맨 위로 버튼 | 스크롤 **300px** 이상 |
| 스크롤 애니메이션 | Intersection Observer **threshold 0.2**. 화면보다 긴 요소는 화면 높이의 0.2 이상 보이면 표시 |
| 다크 모드 | 처음 방문하면 **라이트 모드**. 헤더 오른쪽 끝의 스위치(`role="switch"`, 해 ↔ 달)로 바꾸면 `localStorage`의 `theme` 키에 저장 |
| CSS 불러오는 순서 | 토큰 → 기본 → 컴포넌트 → 레이아웃 → 섹션. 일반 규칙을 먼저 두고, 구체적인 규칙이 뒤에서 덮어씁니다 |

## 상태 → 렌더링 흐름

`js/core/store.js`의 작은 store 하나가 상태를 관리합니다. React의 상태 → 렌더링 흐름을 단순하게 만든 형태입니다.

```
이벤트 ──▶ updateSlice(store, "projects", {...}) ──▶ 구독자에게 알림 ──▶ watch()가 바뀐 조각만 다시 그림
```

- 상태는 항상 새 객체로 바꿉니다(불변 업데이트). 그래서 `===` 비교만으로 어떤 조각이 바뀌었는지 알 수 있습니다.
- `watch(store, 선택, 렌더)`는 선택한 값이 바뀔 때만 렌더를 호출합니다. 예를 들어 필터를 눌러도 통계 숫자 애니메이션은 다시 돌지 않습니다.

| 이벤트 | 상태 변경 | 화면 업데이트 (파일) |
|---|---|---|
| 테마 버튼 `click` | `theme.mode` + localStorage 저장 | `<html data-theme>`, 아이콘 (`features/theme.js`) |
| 페이지 로드 / 재시도 `click` | `projects.status`: loading → success · empty · error | 스피너 · 카드 · 에러 + 재시도 · 빈 메시지 (`features/projects.js`)<br>같은 데이터로 통계 · 타임라인 · 터미널 숫자 갱신 (`features/githubSummary.js`) |
| 필터 버튼 `click` | `projects.filter` | 해당 언어 카드만 (`features/projects.js`) |
| 폼 `input` / `blur` / `submit` | `contact.values` · `touched` · `errors` · `status` | 필드별 에러 표시·숨김, 전송 상태 (`features/contactForm.js`) |
| 햄버거 `click` / `Esc` / 바깥 클릭 | `ui.menuOpen` | `classList.toggle('active')`, `aria-expanded` (`features/navigation.js`) |

## 안정성 처리

| 상황 | 처리 |
|---|---|
| API 요청 한도 (403/429) | 에러 화면에 한도가 풀리는 시각을 안내하고 재시도 버튼을 표시 |
| 응답 지연 | `AbortController`로 8초 뒤 중단하고 에러 화면 표시 |
| 네트워크 끊김 · 잘못된 응답 | 에러 종류(`network` · `parse` · `http` · `not-found`)별로 다른 문구 |
| 반복 새로고침 | 같은 탭에서는 10분 동안 sessionStorage 캐시를 사용해 API를 다시 부르지 않음 |
| 요청 실패 + 이전 데이터 있음 | 이전 목록을 보여 주고 "저장한 목록을 보여 줍니다" 안내 |
| 재시도 연타 | 마지막 요청 결과만 반영 (요청 번호 비교) |
| 팀 프로젝트 · 비공개 데이터만 실패 | `Promise.allSettled`로 따로 처리해, 내 목록은 그대로 표시 (팀 프로젝트는 이전 데이터가 있으면 그것으로, 없으면 생략) |
| 비공개 데이터 형식 오류 | 항목마다 검증해 잘못된 항목만 건너뛰고 콘솔에 이유 표시. 실제 데이터 파일 형식도 단위 테스트로 검사 |
| 외부 문자열 (저장소 설명 등) | `escapeHTML`로 이스케이프, 링크는 `http(s)`만 허용 (XSS 방지) |
| 저장소 사용 불가 (사생활 보호 모드) | localStorage 접근 실패를 잡아 기능은 그대로 동작 |
| 기능 하나가 실패 | `main.js`에서 기능별로 따로 초기화해, 다른 기능은 계속 동작 |
| JavaScript 꺼짐 | `noscript.css`로 내용은 모두 보이고, 프로젝트는 GitHub 링크로 안내 |

## 개인정보 처리

- 저장소(코드 · README · 스크린샷 · 커밋 기록)에는 실명과 사진이 없고, 가린 값(**JiNS** · 아바타)만 있습니다.
- 배포할 때 GitHub Actions(`.github/workflows/pages.yml`)가 저장소 **Secrets**의 실제 이름 · 사진으로 `data-profile` 표시 지점을 바꿔서 배포합니다. Secrets는 저장소 어디에도 보이지 않습니다.
- Secrets가 없거나 잘못되면 가린 상태 그대로 배포됩니다. 로컬 개발도 가린 상태로 동작합니다.

## 화면 구성 포인트

- **Hero**: 점 격자 배경과 움직이는 빛, 실제 프로필을 `cat profile.json`처럼 보여 주는 터미널 카드
- **GitHub 통계**: 공개 저장소 · 사용 언어 · Codyssey 미션 수 · 마지막 커밋을 API 데이터로 계산
- **Codyssey Journey**: **네이티브 과정**(C 생성형 AI → A 서비스 개발 → B 데이터·AI 서비스 → Final Project)과 **올인원 과정**(E1 개발 기본기 → 웹 프론트엔드)으로 나눠 6단계 · 미션 13개를 표시. 요약 숫자 · 과정별 머리말 · 단계별 미션 카드(태그 · 링크) · Final 수상 강조. 과정 · 단계 · 태그는 `data/journey.json`, 날짜 · 설명 · 링크는 GitHub 데이터에서 가져와 합침
- **대표작**: CareBridge와 나루를 문제 → 해결 → 맡은 일 / 주요 기능 → 기술 순서로 소개 (정적 HTML, JS 없이도 보임)
- **한 화면 섹션**: 소개 · 기술 · 연락은 높이를 `화면 - 헤더`로 잡아, 메뉴를 누르면 그 섹션 하나만 화면을 꽉 채움 (`.section--screen`). 휴대폰에서는 아바타 · 간격을 줄이고 부가 문구를 숨겨 한 화면에 맞춤
- **팀 프로젝트**: 다른 계정의 참여 프로젝트([2dion/CareBridge](https://github.com/2dion/CareBridge), Codyssey Final Project 최우수상)를 `config.js`의 `extraRepos`로 지정해 함께 불러옴. 맨 앞 고정 + Team 배지. 통계의 "공개 저장소"는 내 계정 공개 저장소만 셈
- **비공개 작업물** (Naru, Face Recognition, CERT): 비공개 저장소는 토큰 없이는 API로 읽을 수 없고, 토큰을 사이트에 넣으면 누구나 볼 수 있습니다. 그래서 보여 줄 내용만 `data/private-projects.json`에 직접 정리해 Private 배지와 함께 표시합니다. 저장소 링크는 만들지 않습니다.
- **This site 표시**: 이 포트폴리오 저장소(1-1)는 카드와 타임라인에 "This site" 배지와 "지금 보고 있는 사이트" 문구로 표시 (`config.js`의 `currentRepo`)
- **프로젝트 카드**: 언어 색 띠, Codyssey · Team 배지, 배포 사이트가 있으면 "사이트 보기" 링크, 설명 있는 저장소를 앞쪽에 정렬

## 요구사항 체크

- [x] 시맨틱 마크업, 6개 섹션, 앵커 네비게이션, 이미지 `alt`, `label for`–`id` 연결
- [x] `:root` 변수 + `[data-theme="dark"]` 변수, hover · transition · box-shadow
- [x] `<script type="module" defer>` 연결, `const`/`let`만 사용, `onclick` · 인라인 `style` 없음
- [x] 햄버거 메뉴, 부드러운 스크롤, 맨 위로 버튼, 네비게이션 배경 변경, 스크롤 애니메이션
- [x] 다크 모드 + localStorage 유지
- [x] 폼 검증 (필수값, 이메일 형식, 메시지 10자 이상), 필드 아래 에러 문구, `preventDefault` 후 성공 메시지
- [x] 화살표 함수, 템플릿 리터럴, 구조분해 할당, `map` / `filter` / `forEach`
- [x] GitHub API (`/users/JiNS03/repos`) + 로딩 / 성공 / 에러 / 빈 상태, `try/catch`
- [x] 403 (요청 한도 초과) 시 에러 UI + 재시도 버튼
- [x] GitHub Pages 배포

### 🎁 보너스

- [x] 🎁 **언어별 필터**: 저장소 언어로 버튼을 자동 생성하고 `filter()`로 표시
- [x] 🎁 **타이핑 효과**: Hero 문구가 한 글자씩 써지고 지워짐
- [x] 🎁 **시스템 다크 모드 감지**: `prefers-color-scheme` 감지 코드 구현 (`js/features/theme.js`). 기본은 라이트 모드로 두기 위해 지금은 `config.js`의 `theme.followSystem: false`로 꺼 둠 (true로 바꾸면 동작)
- [x] 🎁 **폼 실제 전송**: Google Apps Script 웹 앱(`server/contact-mail.gs`)이 **내 Gmail로 평범한 메일**을 보냄. 받는 주소는 코드에 고정(남에게 보내는 데 악용 불가), 답장 주소(Reply-To)는 방문자 이메일이라 답장하면 바로 방문자에게 감. 서버에서 입력 재검사 · 10분 10통 제한, 사이트에서 10초 시간 초과 · 실패 시 입력 유지 · 스팸 봇 함정 칸(`_gotcha`). Apps Script가 CORS 사전 요청을 못 받으므로 `text/plain`으로 전송

## 테스트

| 종류 | 대상 | 결과 |
|---|---|---|
| 단위 테스트 (`npm test`, Node 내장 `node:test`) | store, 프로젝트 가공·정렬·통계(팀 · 비공개 포함), Journey · 비공개 데이터 검증, 기본 테마, 폼 검증 · 메일 전송(본문 · 함정 칸 · 시간 초과), 배포용 개인정보 넣기, GitHub 에러 분류·시간 초과, 이스케이프 | **62 / 62 통과** |
| 브라우저 E2E (Playwright + Chrome) | 모든 인터랙션, 반응형, 기본 라이트 · 다크 모드 유지, 한국어 메뉴, Journey · 대표작, 스크롤 후 첫 화면 유지, 메뉴 이동 시 소개 · 기술 · 연락이 한 화면을 꽉 채움(3개 화면 크기), 팀 · 비공개 프로젝트 표시, 메일 전송 성공 · 실패 · 봇 차단(메일 서버는 가짜 응답), API 상태 7종 (로딩 · 403 · 500 → 재시도 · 빈 배열 · 네트워크 오류 · 이전 데이터 대체 · 캐시 재사용) | **75 / 75 통과** |

기능을 바꾸는 과정에서 생긴 버그 4개를 배포 전에 테스트로 잡았습니다.

- 미션명에 `-`가 들어간 `E1-1`의 설명 요약이 잘리지 않음 (단위 테스트)
- 실행 환경의 정렬 규칙에 따라 "기타" 필터 위치가 바뀜 (단위 테스트)
- CSS 파일 순서 때문에 데스크톱에서 햄버거 버튼이 다시 보임 (E2E)
- 모바일에서 화면보다 훨씬 긴 Journey가 스크롤 애니메이션 기준(보이는 비율 0.2)에 닿지 못해 계속 숨겨짐 (E2E)

## 실행 방법

1. VS Code로 폴더를 열고 `index.html`에서 **Open with Live Server**를 실행합니다.
2. 브라우저에서 `http://127.0.0.1:5500` 으로 접속합니다.
3. 테스트: `npm test` (Node 22 이상)

> ES 모듈을 사용하므로 `index.html`을 더블클릭(`file://`)해서 열면 동작하지 않습니다. 반드시 Live Server 같은 로컬 서버로 여세요.

> GitHub API는 인증 없이 시간당 60회까지만 호출할 수 있습니다. 짧은 시간에 새로고침을 반복하면 에러 화면이 나옵니다.
