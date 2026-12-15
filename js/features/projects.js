/**
 * Projects (GitHub API)
 *   로드/재시도 → projects.status: loading → success | empty | error → 목록·필터 렌더
 *   필터 클릭   → projects.filter 변경 → 목록만 다시 렌더
 */
import { required } from "../core/dom.js";
import { updateSlice, watch } from "../core/store.js";
import { fetchRepos, readAnyCache } from "../api/github.js";
import { selectVisibleRepos, filterByLanguage, languageOptions, ALL } from "../domain/projects.js";
import { projectCard } from "../components/projectCard.js";
import { filterBar } from "../components/filterBar.js";
import { loadingView, errorView, emptyView } from "../components/statusView.js";
import { formatTime } from "../utils/format.js";
import { CONFIG } from "../config.js";

/** 에러 종류 → 사용자에게 보여 줄 안내 문구 */
export const errorDetail = (error) => {
  switch (error?.kind) {
    case "rate-limit":
      return error.resetAt
        ? `GitHub API 요청 한도를 넘었습니다. ${formatTime(error.resetAt)} 이후에 다시 시도해 주세요.`
        : "GitHub API 요청 한도를 넘었습니다. 잠시 후 다시 시도해 주세요.";
    case "timeout":
      return "응답이 너무 늦습니다. 잠시 후 다시 시도해 주세요.";
    case "network":
      return "네트워크 연결을 확인해 주세요.";
    case "not-found":
      return "GitHub 사용자를 찾을 수 없습니다.";
    default:
      return error?.message ?? "알 수 없는 오류가 발생했습니다.";
  }
};

let latestRequest = 0; // 재시도를 연달아 눌러도 마지막 요청 결과만 반영

export const loadProjects = async (store, { force = false } = {}) => {
  const requestId = ++latestRequest;
  const { user, hiddenRepos, codysseyRepos, timeoutMs, cacheTtlMs } = CONFIG.github;
  updateSlice(store, "projects", { status: "loading", error: null, stale: false });

  try {
    const { data, savedAt } = await fetchRepos(user, { timeoutMs, cacheTtlMs, force });
    if (requestId !== latestRequest) return;
    const items = selectVisibleRepos(data, { hiddenRepos, codysseyRepos });
    updateSlice(store, "projects", { status: items.length ? "success" : "empty", items, savedAt, filter: ALL });
  } catch (error) {
    if (requestId !== latestRequest) return;

    // 실패했지만 이전에 받아 둔 데이터가 있으면 그것을 보여 주고 안내만 한다
    const cached = readAnyCache(user);
    if (cached) {
      const items = selectVisibleRepos(cached.data, { hiddenRepos, codysseyRepos });
      updateSlice(store, "projects", {
        status: items.length ? "success" : "empty",
        items,
        savedAt: cached.savedAt,
        stale: true,
        error,
      });
      return;
    }
    updateSlice(store, "projects", { status: "error", error, items: [] });
  }
};

export const initProjects = (store) => {
  const view = required("#projects-view");
  const filters = required("#project-filters");
  const notice = required("#projects-notice");

  watch(store, (s) => s.projects, (projects) => {
    const { status, items, filter, error, stale, savedAt } = projects;
    view.setAttribute("aria-busy", String(status === "loading"));

    // 필터 버튼: 데이터가 있을 때만
    filters.innerHTML = status === "success" ? filterBar(languageOptions(items), filter) : "";

    // 이전 데이터를 보여 주는 중이면 안내
    notice.hidden = !stale;
    notice.textContent = stale
      ? `최신 목록을 불러오지 못해 ${formatTime(new Date(savedAt))}에 저장한 목록을 보여 줍니다. (${errorDetail(error)})`
      : "";

    if (status === "loading" || status === "idle") {
      view.innerHTML = loadingView();
      return;
    }
    if (status === "error") {
      view.innerHTML = errorView({ detail: errorDetail(error) });
      return;
    }

    const visible = filterByLanguage(items, filter);
    view.innerHTML = visible.length ? visible.map(projectCard).join("") : emptyView();
  });

  // 이벤트 위임: 다시 그려도 리스너를 다시 붙일 필요가 없다
  filters.addEventListener("click", (event) => {
    const button = event.target.closest("[data-filter]");
    if (button) updateSlice(store, "projects", { filter: button.dataset.filter });
  });

  view.addEventListener("click", (event) => {
    if (event.target.closest('[data-action="retry"]')) loadProjects(store, { force: true });
  });

  loadProjects(store);
};
