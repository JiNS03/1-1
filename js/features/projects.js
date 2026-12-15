/**
 * Projects (GitHub API)
 *   로드/재시도 → projects.status: loading → success | empty | error → 목록·필터 렌더
 *   필터 클릭   → projects.filter 변경 → 목록만 다시 렌더
 */
import { required } from "../core/dom.js";
import { updateSlice, watch } from "../core/store.js";
import { fetchRepos, fetchRepo, readAnyCache, reposCacheKey, repoCacheKey } from "../api/github.js";
import { fetchLocalJSON } from "../api/localData.js";
import { buildProjectList, filterByLanguage, languageOptions, ALL } from "../domain/projects.js";
import { parsePrivateProjects } from "../domain/privateProjects.js";
import { validateJourney, journeyRepoNames } from "../domain/journey.js";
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
      return "GitHub 사용자 또는 저장소를 찾을 수 없습니다.";
    default:
      return error?.message ?? "알 수 없는 오류가 발생했습니다.";
  }
};

let latestRequest = 0; // 재시도를 연달아 눌러도 마지막 요청 결과만 반영

/** 참여 프로젝트: 성공한 것만 모은다. 실패하면 이전에 받아 둔 값, 그것도 없으면 건너뛴다. */
const collectExtras = (results, fullNames) =>
  results
    .map((result, i) =>
      result.status === "fulfilled" ? result.value.data : readAnyCache(repoCacheKey(fullNames[i]))?.data
    )
    .filter(Boolean);

/** 비공개 작업물 JSON → 검증 통과 항목만 (실패해도 전체 목록에는 영향 없음) */
const collectPrivates = (result, codysseyRepos) => {
  if (result.status !== "fulfilled") {
    console.warn("[projects] 비공개 작업물 데이터를 불러오지 못했습니다:", result.reason);
    return [];
  }
  const { items, rejected } = parsePrivateProjects(result.value, { codysseyRepos });
  rejected.forEach(({ index, name, problems }) =>
    console.warn(`[projects] private-projects.json #${index} (${name}) 건너뜀:`, problems.join(", "))
  );
  return items;
};

/** Codyssey Journey JSON → 검증 통과 시 데이터, 실패하면 null (Codyssey 판정은 설명의 'Codyssey'로만) */
const collectJourney = (result) => {
  if (result.status !== "fulfilled") {
    console.warn("[journey] journey.json 을 불러오지 못했습니다:", result.reason);
    return null;
  }
  const problems = validateJourney(result.value);
  if (problems.length) {
    console.warn("[journey] journey.json 형식 오류:", problems.join(", "));
    return null;
  }
  return result.value;
};

export const loadProjects = async (store, { force = false } = {}) => {
  const requestId = ++latestRequest;
  const { user, hiddenRepos, extraRepos, currentRepo, privateProjectsUrl, journeyUrl, timeoutMs, cacheTtlMs } = CONFIG.github;
  const options = { timeoutMs, cacheTtlMs, force };
  updateSlice(store, "projects", { status: "loading", error: null, stale: false });

  // 내 저장소 · 비공개 작업물 · Journey · 참여 프로젝트를 동시에 요청 (내 저장소 외의 실패는 전체 실패로 보지 않음)
  const [own, privateData, journeyData, ...extras] = await Promise.allSettled([
    fetchRepos(user, options),
    fetchLocalJSON(privateProjectsUrl),
    fetchLocalJSON(journeyUrl),
    ...extraRepos.map((fullName) => fetchRepo(fullName, options)),
  ]);
  if (requestId !== latestRequest) return;

  const journey = collectJourney(journeyData);
  updateSlice(store, "journey", { data: journey });
  const codysseyRepos = journeyRepoNames(journey);
  const extra = collectExtras(extras, extraRepos);
  const privates = collectPrivates(privateData, codysseyRepos);
  const build = (ownData) => buildProjectList({ own: ownData, extra, privates }, { hiddenRepos, codysseyRepos, user, currentRepo });

  if (own.status === "fulfilled") {
    const items = build(own.value.data);
    updateSlice(store, "projects", {
      status: items.length ? "success" : "empty",
      items,
      savedAt: own.value.savedAt,
      filter: ALL,
    });
    return;
  }

  // 내 목록 요청이 실패했지만 이전에 받아 둔 데이터가 있으면 그것을 보여 주고 안내만 한다
  const error = own.reason;
  const cached = readAnyCache(reposCacheKey(user));
  if (cached) {
    const items = build(cached.data);
    updateSlice(store, "projects", {
      status: items.length ? "success" : "empty",
      items,
      savedAt: cached.savedAt,
      stale: true,
      error,
      filter: ALL,
    });
    return;
  }
  updateSlice(store, "projects", { status: "error", error, items: [] });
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
