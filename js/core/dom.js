/** DOM 선택 도우미 (querySelector / querySelectorAll) */
export const $ = (selector, parent = document) => parent.querySelector(selector);
export const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

/** 필수 요소를 찾고, 없으면 어떤 요소가 빠졌는지 바로 알려 준다 */
export const required = (selector, parent = document) => {
  const el = parent.querySelector(selector);
  if (!el) throw new Error(`필수 요소를 찾을 수 없습니다: ${selector}`);
  return el;
};

/** 사용자가 '움직임 줄이기'를 켰는지 */
export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
