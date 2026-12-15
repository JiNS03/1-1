/**
 * 프로젝트 데이터 가공 (순수 함수: DOM·네트워크 없이 입력 → 출력만)
 * 화면 코드와 분리해 두어 tests/projects.test.js 에서 그대로 검사한다.
 */
export const ALL = "All";
export const NO_LANGUAGE = "기타";
const CODYSSEY = /codyssey/i;

/**
 * Codyssey 작업물인지: 지정한 저장소 목록에 있거나(대소문자 무시) 설명에 "Codyssey"가 있으면 true
 */
export const isCodysseyRepo = ({ name, description }, codysseyRepos = []) =>
  codysseyRepos.some((repo) => repo.toLowerCase() === String(name).toLowerCase()) ||
  CODYSSEY.test(description ?? "");

/** GitHub API 응답 하나 → 화면에서 쓰는 모양 (필요한 값만 구조분해로 꺼냄) */
export const normalizeRepo = (repo, { codysseyRepos = [] } = {}) => {
  const {
    name,
    description,
    language,
    stargazers_count: stars = 0,
    html_url: url,
    pushed_at: updatedAt,
    created_at: createdAt,
  } = repo;

  return {
    name,
    description: description?.trim() || "",
    language: language ?? NO_LANGUAGE,
    stars,
    url,
    updatedAt,
    createdAt,
    isCodyssey: isCodysseyRepo(repo, codysseyRepos),
  };
};

/** 설명이 있는 저장소를 앞으로, 같은 조건이면 최근 업데이트 순 */
export const compareByQuality = (a, b) =>
  Number(Boolean(b.description)) - Number(Boolean(a.description)) ||
  new Date(b.updatedAt) - new Date(a.updatedAt);

/** 원본 응답 배열 → 포크·숨김 저장소 제외 → 정규화 → 정렬 */
export const selectVisibleRepos = (repos, { hiddenRepos = [], codysseyRepos = [] } = {}) =>
  repos
    .filter(({ fork, archived, name }) => !fork && !archived && !hiddenRepos.includes(name))
    .map((repo) => normalizeRepo(repo, { codysseyRepos }))
    .sort(compareByQuality);

/** 선택한 언어만 (All이면 전체) */
export const filterByLanguage = (items, language) =>
  language === ALL ? items : items.filter((item) => item.language === language);

/** 언어별 개수 → 필터 버튼 목록 [{ language, count }]
 *  순서: All → 언어 ABC순 → 기타(언어 없음)는 항상 마지막 (실행 환경의 정렬 규칙과 무관) */
export const languageOptions = (items) => {
  const counts = items.reduce((acc, { language }) => {
    acc[language] = (acc[language] ?? 0) + 1;
    return acc;
  }, {});
  const rank = (language) => (language === NO_LANGUAGE ? 1 : 0);
  const languages = Object.keys(counts).sort(
    (a, b) => rank(a) - rank(b) || a.localeCompare(b, "en", { sensitivity: "base" })
  );
  return [{ language: ALL, count: items.length }, ...languages.map((language) => ({ language, count: counts[language] }))];
};

/** 통계 카드에 쓸 숫자 */
export const computeStats = (items) => {
  const languages = new Set(items.map(({ language }) => language).filter((lang) => lang !== NO_LANGUAGE));
  const latest = items.reduce(
    (best, item) => (!best || new Date(item.updatedAt) > new Date(best.updatedAt) ? item : best),
    null
  );
  return {
    repos: items.length,
    languages: languages.size,
    missions: items.filter(({ isCodyssey }) => isCodyssey).length,
    lastPushedAt: latest?.updatedAt ?? null,
  };
};

/** "Codyssey E1-3: 설명" / "Codyssey E1-2 - 설명" → "설명" */
export const summarize = (description) => {
  // "Codyssey" + 미션명(E1-1 처럼 '-'가 들어갈 수 있음) + ':' 또는 ' - ' + 설명
  const match = description.match(/^codyssey\s+\S+?\s*(?::|\s-)\s+(.+)$/i);
  return (match ? match[1] : description).trim();
};

/** Codyssey 미션 저장소를 만든 날짜순으로 */
export const codysseyTimeline = (items) =>
  items
    .filter(({ isCodyssey }) => isCodyssey)
    .map((item) => ({ ...item, summary: summarize(item.description) }))
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
