/**
 * 스크롤 효과
 *   - 60px 이상: 헤더 배경 변경 (.scrolled)
 *   - 300px 이상: 맨 위로 버튼 표시 (.show), 클릭하면 맨 위로
 *   - 스크롤 애니메이션: Intersection Observer(threshold 0.2)로 .reveal → .visible
 *
 * scroll 이벤트는 1초에 수십 번 발생하므로 requestAnimationFrame으로 프레임당 한 번만 처리한다.
 */
import { $$, required } from "../core/dom.js";
import { CONFIG } from "../config.js";

const initScrollState = () => {
  const header = required("#site-header");
  const topButton = required("#scroll-top");
  let ticking = false;

  const update = () => {
    const { scrollY } = window;
    header.classList.toggle("scrolled", scrollY >= CONFIG.scroll.navY);
    topButton.classList.toggle("show", scrollY >= CONFIG.scroll.topButtonY);
    ticking = false;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    },
    { passive: true }
  );
  update(); // 새로고침 시 중간 위치에서 시작해도 맞게

  topButton.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
};

const initReveal = () => {
  const targets = $$(".reveal");
  if (!("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("visible")); // 지원하지 않는 브라우저는 바로 표시
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        target.classList.add("visible");
        observer.unobserve(target); // 한 번 나타나면 관찰 종료
      });
    },
    { threshold: CONFIG.scroll.revealThreshold }
  );
  targets.forEach((el) => observer.observe(el));
};

export const initScrollEffects = () => {
  initScrollState();
  initReveal();
};
