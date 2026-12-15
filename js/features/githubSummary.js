/**
 * GitHub 요약: 통계 카드 · 터미널 저장소 수 · Codyssey 타임라인
 * 별도 요청 없이 projects 상태의 items를 그대로 가공해서 보여 준다.
 */
import { $$, required, prefersReducedMotion } from "../core/dom.js";
import { watch } from "../core/store.js";
import { computeStats, codysseyTimeline } from "../domain/projects.js";
import { timelineItem, timelineMessage } from "../components/timelineItem.js";
import { daysAgo } from "../utils/format.js";

/** 0 → target 까지 숫자가 올라가는 애니메이션 */
const countUp = (el, target) => {
  if (prefersReducedMotion() || target === 0) {
    el.textContent = String(target);
    return;
  }
  const start = performance.now();
  const duration = 1200;
  const step = (now) => {
    const t = Math.min((now - start) / duration, 1);
    el.textContent = String(Math.round(target * (1 - (1 - t) ** 3))); // easeOutCubic
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};

export const initGithubSummary = (store) => {
  const stats = Object.fromEntries($$("[data-stat]").map((el) => [el.dataset.stat, el]));
  const terminalRepos = required("#terminal-repos");
  const timeline = required("#timeline");

  // items 배열이 바뀔 때만 (필터 클릭으로는 다시 그리지 않음)
  watch(
    store,
    (s) => (s.projects.status === "success" ? s.projects.items : s.projects.status),
    (itemsOrStatus) => {
      if (!Array.isArray(itemsOrStatus)) {
        const placeholder = itemsOrStatus === "loading" || itemsOrStatus === "idle" ? "…" : "-";
        Object.values(stats).forEach((el) => {
          el.textContent = placeholder;
        });
        terminalRepos.textContent = placeholder === "…" ? "loading..." : "unavailable";
        timeline.innerHTML = timelineMessage(
          placeholder === "…" ? "미션 기록을 불러오는 중..." : "미션 기록을 불러오지 못했습니다."
        );
        return;
      }

      const { repos, languages, missions, lastPushedAt } = computeStats(itemsOrStatus);
      countUp(stats.repos, repos);
      countUp(stats.languages, languages);
      countUp(stats.missions, missions);
      stats.recent.textContent = lastPushedAt ? daysAgo(lastPushedAt) : "-";
      terminalRepos.textContent = String(repos);

      const entries = codysseyTimeline(itemsOrStatus);
      timeline.innerHTML = entries.length
        ? entries.map(timelineItem).join("")
        : timelineMessage("표시할 미션 기록이 없습니다.");
    }
  );
};
