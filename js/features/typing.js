/**
 * Hero 타이핑 효과 (보너스): 문장을 한 글자씩 쓰고 지우기를 반복한다.
 * '움직임 줄이기' 설정이면 첫 문장을 고정으로 보여 준다.
 * 탭이 숨겨지면 멈췄다가 다시 보이면 이어서 진행한다.
 */
import { $, prefersReducedMotion } from "../core/dom.js";
import { CONFIG } from "../config.js";

export const initTyping = () => {
  const el = $("#typing-text");
  const { phrases, typeDelay, deleteDelay, holdDelay } = CONFIG.typing;
  if (!el || phrases.length === 0 || prefersReducedMotion()) return;

  let phraseIndex = 0;
  let charIndex = 0;
  let deleting = false;
  let timer = null;

  const tick = () => {
    const current = phrases[phraseIndex];
    charIndex += deleting ? -1 : 1;
    el.textContent = current.slice(0, charIndex);

    let delay = deleting ? deleteDelay : typeDelay;
    if (!deleting && charIndex === current.length) {
      deleting = true;
      delay = holdDelay; // 문장이 완성되면 잠깐 멈춤
    } else if (deleting && charIndex === 0) {
      deleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      delay = 400;
    }
    timer = setTimeout(tick, delay);
  };

  document.addEventListener("visibilitychange", () => {
    clearTimeout(timer);
    if (!document.hidden) timer = setTimeout(tick, typeDelay);
  });

  el.textContent = "";
  timer = setTimeout(tick, 600);
};
