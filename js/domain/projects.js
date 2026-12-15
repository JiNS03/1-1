/**
 * 프로젝트 데이터 가공 (순수 함수: DOM·네트워크 없이 입력 → 출력만)
 * 화면 코드와 분리해 두어 tests/projects.test.js 에서 그대로 검사한다.
 */
export const ALL = "All";
export const NO_LANGUAGE = "기타";
const CODYSSEY = /codyssey|코디세이/i;

/**
 * Codyssey 작업물인지: 지정한 저장소 목록에 있거나(대소문자 무시) 설명에 "Codyssey"/"코디세이"가 있으면 true
 */
export const isCodysseyRepo = ({ name, description }, codysseyRepos = []) =>
  codysseyRepos.some((repo) => repo.toLowerCase() === String(name).toLowerCase()) ||
  CODYSSEY.test(description ?? "");

/**
 * GitHub API 응답 하나 → 화면에서 쓰는 모양 (필요한 값만 구조분해로 꺼냄)
 * @param {object} repo  GitHub 저장소 객체
 * @param {{ codysseyRepos?: string[], user?: string, pinned?: boolean }} options
 *   user   : 내 GitHub 아이디. 소유자가 다르면 팀 프로젝트(isTeam)로 본다.
 *   pinned : 목록 맨 앞에 고정할지 (직접 지정한 참여 프로젝트)
 */
export const normalizeRepo = (repo, { codysseyRepos = [], user = "", pinned = false } = {}) => {
  const {
    name,
    full_name: fullName = name,
    owner: { login: owner = "" } = {},
    description,
    language,
    stargazers_count: stars = 0,
    html_url: url,
    homepage,
    pushed_at: updatedAt,
    created_at: createdAt,
  } = repo;

  return {
    name,
    fullName,
    owner,
    isTeam: Boolean(user && owner) && owner.toLowerCase() !== user.toLowerCase(),
    pinned,
    description: description?.trim() || "",
    language: language ?? NO_LANGUAGE,
    stars,
    url,
    homepage: homepage?.trim() || "",
    updatedAt,
    createdAt,
    isCodyssey: isCodysseyRepo(repo, codysseyRepos),
  };
};

/** 고정 → 설명 있음 → 최근 업데이트 순 */
export const compareByQuality = (a, b) =>
  Number(b.pinned) - Number(a.pinned) ||
  Number(Boolean(b.description)) - Number(Boolean(a.description)) ||
  new Date(b.updatedAt) - new Date(a.updatedAt);

/** 내 저장소 목록 → 포크 · 보관 · 숨김 제외 → 정규화 → 정렬 */
export const selectVisibleRepos = (repos, { hiddenRepos = [], codysseyRepos = [], user = "" } = {}) =>
  repos
    .filter(({ fork, archived, name }) => !fork && !archived && !hiddenRepos.includes(name))
    .map((repo) => normalizeRepo(repo, { codysseyRepos, user }))
    .sort(compareByQuality);

/**
 * 내 저장소 + 직접 지정한 참여 프로젝트를 하나의 목록으로.
 * 참여 프로젝트는 직접 고른 것이므로 보관(archived) 상태여도 포함하고 맨 앞에 고정한다.
 * 같은 저장소가 양쪽에 있으면 한 번만 넣는다.
 */
export const buildProjectList = ({ own = [], extra = [] }, { hiddenRepos = [], codysseyRepos = [], user = "" } = {}) => {
  const mine = selectVisibleRepos(own, { hiddenRepos, codysseyRepos, user });
  const seen = new Set(mine.map(({ fullName }) => fullName.toLowerCase()));
  const pinned = extra
    .map((repo) => normalizeRepo(repo, { codysseyRepos, user, pinned: true }))
    .filter(({ fullName }) => !seen.has(fullName.toLowerCase()));
  return [...pinned, ...mine].sort(compareByQuality);
};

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

/**
 * 통계 카드에 쓸 숫자
 *   repos    : 내 계정의 공개 저장소 수 (팀 프로젝트 제외)
 *   languages: 사용 언어 수 (팀 프로젝트 포함, '기타' 제외)
 *   missions : Codyssey 작업물 수 (팀 프로젝트 포함)
 */
export const computeStats = (items) => {
  const languages = new Set(items.map(({ language }) => language).filter((lang) => lang !== NO_LANGUAGE));
  const mine = items.filter(({ isTeam }) => !isTeam);
  const latest = mine.reduce(
    (best, item) => (!best || new Date(item.updatedAt) > new Date(best.updatedAt) ? item : best),
    null
  );
  return {
    repos: mine.length,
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

/** Codyssey 작업물을 만든 날짜순으로 */
export const codysseyTimeline = (items) =>
  items
    .filter(({ isCodyssey }) => isCodyssey)
    .map((item) => ({ ...item, summary: summarize(item.description) }))
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
