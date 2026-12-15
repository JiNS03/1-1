# 1-1. 반응형 포트폴리오 웹사이트

순수 **HTML · CSS · JavaScript**만으로 만든 JiNS의 자기소개 포트폴리오입니다.
"사용자 이벤트 → 상태 변경 → 화면 업데이트" 흐름을 직접 구현하는 것이 목표입니다.

- **배포 URL**: https://jins03.github.io/1-1/
- **저장소**: https://github.com/JiNS03/1-1

## 스크린샷

### 데스크톱 (1440px)

| Hero | About |
|:---:|:---:|
| <img src="docs/desktop-hero.png" alt="데스크톱 Hero"> | <img src="docs/desktop-about.png" alt="데스크톱 About"> |
| **Skills** | **Projects** |
| <img src="docs/desktop-skills.png" alt="데스크톱 Skills"> | <img src="docs/desktop-projects.png" alt="데스크톱 Projects"> |
| **Contact** | |
| <img src="docs/desktop-contact.png" alt="데스크톱 Contact"> | |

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

```
1-1/
├── index.html        # 메인 페이지 (Hero · About · Skills · Projects · Contact · Footer)
├── css/style.css     # 디자인 토큰, 레이아웃, 반응형, 다크 모드
├── js/main.js        # 상태(state) + 이벤트 + 렌더 함수
├── images/           # 아바타, 파비콘 (SVG)
└── docs/             # README 스크린샷
```

## 설계 기준

| 항목 | 기준 |
|---|---|
| 네비게이션 | **Flexbox** (로고 왼쪽, 메뉴 오른쪽). 한 줄로 늘어놓는 1차원 배치라서 Flex를 선택 |
| 프로젝트 카드 | **Grid** `repeat(auto-fit, minmax(260px, 1fr))`. 행·열 2차원 배치라서 Grid를 선택 |
| 브레이크포인트 | 기본 = 모바일, **768px** = 태블릿 (메뉴 펼침, 햄버거 숨김), **1024px** = 데스크톱 |
| 네비게이션 배경 변경 | 스크롤 **60px** 이상 |
| 맨 위로 버튼 | 스크롤 **300px** 이상 |
| 스크롤 애니메이션 | Intersection Observer **threshold 0.2** |
| 다크 모드 저장 | `localStorage`의 `theme` 키 |

## 상태 → 렌더링 흐름

`js/main.js`의 `state` 객체 하나에 화면 상태를 모으고, 이벤트가 상태를 바꾸면 해당 `render` 함수가 DOM을 다시 그립니다.

| 이벤트 | 상태 변경 | 화면 업데이트 |
|---|---|---|
| 테마 버튼 `click` | `state.theme` + localStorage 저장 | `renderTheme()` → `<html data-theme>`와 아이콘 변경 |
| 페이지 로드 / 재시도 `click` | `state.projects.status`: loading → success / empty / error | `renderProjects()` → 스피너 · 카드 · 에러 + 재시도 · 빈 메시지<br>같은 데이터로 GitHub 통계(숫자 카운트업), Codyssey 타임라인, 터미널 저장소 수도 함께 갱신 |
| 폼 `input` / `blur` / `submit` | `state.form.errors`, `touched`, `status` | `renderField()`, `renderFormStatus()` → 에러 문구 표시·숨김, 성공 메시지 |
| 필터 버튼 `click` | `state.projects.filter` | `renderProjects()` → 해당 언어 카드만 표시 |
| 햄버거 `click` | `state.menuOpen` | `renderMenu()` → `classList.toggle('active')` |

## 화면 구성 포인트

- **Hero**: 점 격자 배경과 움직이는 빛, 실제 프로필을 `cat profile.json`처럼 보여 주는 터미널 카드
- **GitHub 통계**: 공개 저장소 · 사용 언어 · Codyssey 미션 수 · 마지막 커밋을 API 데이터로 계산
- **Codyssey Journey**: 설명에 "Codyssey"가 들어간 저장소를 만든 날짜순 타임라인으로 자동 생성
- **프로젝트 카드**: 언어 색 띠, Codyssey 배지, 설명 있는 저장소를 앞쪽에 정렬

## 요구사항 체크

- [x] 시맨틱 마크업, 6개 섹션, 앵커 네비게이션, 이미지 `alt`, `label for`–`id` 연결
- [x] `:root` 변수 + `[data-theme="dark"]` 변수, hover · transition · box-shadow
- [x] `defer` 연결, `const`/`let`만 사용, `onclick` · 인라인 `style` 없음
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
- [x] 🎁 **시스템 다크 모드 감지**: 저장된 설정이 없으면 `prefers-color-scheme`를 따름
- [ ] 🎁 **폼 실제 전송**: Formspree 연동 코드 완료. `CONFIG.formEndpoint`에 폼 주소를 넣으면 실제 전송 (지금은 비어 있어 "입력 확인" 메시지만 표시)

## 동작 확인

Playwright로 실제 Chrome에서 기능 33개를 자동 점검했습니다. 결과는 **33/33 통과**입니다.

- 확인한 기능: 카드 렌더링, 필터, 햄버거 열기·닫기, 60px / 300px 스크롤 기준, 부드러운 스크롤, reveal, 폼 검증 4종, 다크 모드 새로고침 유지, 시스템 다크 감지, 모바일 가로 스크롤 없음
- 로딩 · 403 · 500 → 재시도 · 빈 배열 · 네트워크 오류 상태는 API 응답을 가짜로 바꿔(mock) 확인했습니다.

## 실행 방법

1. VS Code로 폴더를 열고 `index.html`에서 **Open with Live Server**를 실행합니다.
2. 브라우저에서 `http://127.0.0.1:5500` 으로 접속합니다.

> GitHub API는 인증 없이 시간당 60회까지만 호출할 수 있습니다. 짧은 시간에 새로고침을 반복하면 에러 화면이 나옵니다.
