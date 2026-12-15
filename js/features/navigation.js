/**
 * 네비게이션
 *   - 햄버거: 클릭 → ui.menuOpen 변경 → classList.toggle('active')
 *   - 앵커 링크: 부드러운 스크롤 + 모바일 메뉴 닫기
 *   - 현재 보고 있는 섹션의 메뉴 강조 (scroll spy)
 */
import { $$, required } from "../core/dom.js";
import { updateSlice, watch } from "../core/store.js";

const TABLET = window.matchMedia("(min-width: 768px)");

const setMenuOpen = (store, menuOpen) => updateSlice(store, "ui", { menuOpen });

const initMenu = (store) => {
  const burger = required("#nav-burger");
  const menu = required("#nav-menu");

  watch(store, (s) => s.ui.menuOpen, (open) => {
    menu.classList.toggle("active", open);
    burger.classList.toggle("active", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
  });

  burger.addEventListener("click", () => setMenuOpen(store, !store.getState().ui.menuOpen));

  // Esc 키, 메뉴 바깥 클릭, 태블릿 폭 이상으로 커지면 닫기
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && store.getState().ui.menuOpen) {
      setMenuOpen(store, false);
      burger.focus();
    }
  });
  document.addEventListener("click", (event) => {
    if (store.getState().ui.menuOpen && !event.target.closest("#nav-menu, #nav-burger")) {
      setMenuOpen(store, false);
    }
  });
  TABLET.addEventListener("change", ({ matches }) => {
    if (matches) setMenuOpen(store, false);
  });
};

// 이벤트 위임: 나중에 그려지는 링크(Journey 단계 바로 가기 등)도 같은 방식으로 처리
const initSmoothScroll = (store) => {
  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute("href");
    const target = id.length > 1 ? document.getElementById(id.slice(1)) : null;
    if (!target) return;

    event.preventDefault(); // 기본 점프 이동을 막고 부드럽게 이동
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    history.replaceState(null, "", id);
    setMenuOpen(store, false);
  });
};

const initScrollSpy = () => {
  const links = $$(".nav__link");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        links.forEach((link) => {
          const current = link.getAttribute("href") === `#${target.id}`;
          link.classList.toggle("current", current);
          if (current) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
      });
    },
    { rootMargin: "-45% 0px -50% 0px" } // 화면 가운데 줄에 걸친 섹션
  );
  $$("main section[id]").forEach((section) => observer.observe(section));
};

export const initNavigation = (store) => {
  initMenu(store);
  initSmoothScroll(store);
  initScrollSpy();
};
