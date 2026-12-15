/**
 * 진입점: 상태 저장소를 만들고 기능을 하나씩 연결한다.
 * 기능별 코드는 features/ 에 있고, 여기서는 순서만 정한다.
 *
 *   js/
 *   ├── main.js            진입점 (이 파일)
 *   ├── config.js          기준값 (스크롤 60/300px, threshold 0.2 등)
 *   ├── state.js           앱 상태의 초기 모양
 *   ├── core/              store(상태 관리), dom 도우미
 *   ├── api/               GitHub · 폼 전송 (네트워크만 담당)
 *   ├── domain/            데이터 가공 · 검증 (순수 함수, 테스트 대상)
 *   ├── components/        HTML 템플릿 함수
 *   ├── features/          이벤트 → 상태 → 렌더를 연결하는 기능 단위
 *   └── utils/             포맷, 저장소, 이스케이프
 */
import { createAppStore } from "./state.js";
import { initTheme } from "./features/theme.js";
import { initNavigation } from "./features/navigation.js";
import { initScrollEffects } from "./features/scrollEffects.js";
import { initTyping } from "./features/typing.js";
import { initProjects } from "./features/projects.js";
import { initGithubSummary } from "./features/githubSummary.js";
import { initJourney } from "./features/journey.js";
import { initContactForm } from "./features/contactForm.js";

const store = createAppStore();

// 한 기능이 실패해도 나머지 기능은 동작하도록 각각 감싼다
const features = [
  ["theme", () => initTheme(store)],
  ["navigation", () => initNavigation(store)],
  ["scroll", () => initScrollEffects()],
  ["typing", () => initTyping()],
  ["github-summary", () => initGithubSummary(store)], // projects보다 먼저 구독해야 첫 로딩 상태도 받는다
  ["journey", () => initJourney(store)],
  ["projects", () => initProjects(store)],
  ["contact", () => initContactForm(store)],
];

features.forEach(([name, init]) => {
  try {
    init();
  } catch (error) {
    console.error(`[${name}] 초기화 실패:`, error);
  }
});

document.querySelector("#year").textContent = String(new Date().getFullYear());
