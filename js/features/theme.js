/**
 * 다크 모드
 *   클릭 → theme 상태 변경(+localStorage 저장) → <html data-theme> · 버튼 아이콘 갱신
 *   저장한 적이 없으면 라이트 모드로 시작한다.
 *   CONFIG.theme.followSystem 이 true면 대신 시스템 설정(prefers-color-scheme)을 따른다.
 */
import { required } from "../core/dom.js";
import { updateSlice, watch } from "../core/store.js";
import { readItem, writeItem } from "../utils/storage.js";
import { CONFIG } from "../config.js";

const VALID = ["light", "dark"];

/**
 * 처음 테마 결정 (순수 함수, 테스트 대상)
 *   1) 사용자가 고른 값이 저장돼 있으면 그 값
 *   2) followSystem이면 시스템 설정
 *   3) 그 외에는 라이트
 */
export const initialTheme = ({ saved, followSystem, systemDark }) => {
  if (VALID.includes(saved)) return { mode: saved, source: "user" };
  if (followSystem) return { mode: systemDark ? "dark" : "light", source: "system" };
  return { mode: "light", source: "default" };
};

export const initTheme = (store) => {
  const button = required("#theme-toggle");
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
  const { storageKey, followSystem } = CONFIG.theme;
  const saved = readItem(storageKey);

  updateSlice(store, "theme", initialTheme({ saved, followSystem, systemDark: systemDark.matches }));

  // 렌더: 상태 → 화면
  watch(store, (s) => s.theme, ({ mode }) => {
    const isDark = mode === "dark";
    document.documentElement.setAttribute("data-theme", mode);
    button.innerHTML = `<i class="fa-solid ${isDark ? "fa-sun" : "fa-moon"}" aria-hidden="true"></i>`;
    button.setAttribute("aria-label", isDark ? "라이트 모드로 전환" : "다크 모드로 전환");
    button.setAttribute("aria-pressed", String(isDark));
  });

  // 이벤트: 클릭 → 상태 변경 + 저장
  button.addEventListener("click", () => {
    const mode = store.getState().theme.mode === "dark" ? "light" : "dark";
    writeItem(CONFIG.theme.storageKey, mode);
    updateSlice(store, "theme", { mode, source: "user" });
  });

  // 시스템 설정이 바뀌면, 시스템을 따르는 설정이고 사용자가 직접 고른 적이 없을 때만 따라간다
  systemDark.addEventListener("change", ({ matches }) => {
    if (followSystem && store.getState().theme.source === "system") {
      updateSlice(store, "theme", { mode: matches ? "dark" : "light" });
    }
  });
};
