/**
 * Codyssey Journey 데이터 (data/journey.json) 검증 · 조립 (순수 함수)
 *
 * journey.json 이 "어떤 저장소가 Codyssey 작업물인지"의 기준이다.
 *   - 단계(phase)와 미션별 태그는 이 파일에서
 *   - 날짜 · 설명 · 링크는 GitHub에서 불러온 프로젝트 목록에서 가져와 합친다
 */
import { summarize } from "./projects.js";

const PHASE_KEY = /^[A-Z][A-Z0-9]{0,3}$/;

/** journey.json 전체 검사 → 문제 목록 (비어 있으면 통과) */
export const validateJourney = (data) => {
  if (!data || typeof data !== "object" || !Array.isArray(data.phases)) return ["phases 배열이 없습니다"];

  const problems = [];
  const keys = new Set();
  const repos = new Set();
  data.phases.forEach((phase, i) => {
    const at = `phases[${i}]`;
    if (!PHASE_KEY.test(phase?.key ?? "")) problems.push(`${at}.key: 대문자 1~4자여야 합니다`);
    else if (keys.has(phase.key)) problems.push(`${at}.key: '${phase.key}' 중복`);
    keys.add(phase?.key);
    ["title", "summary", "icon"].forEach((field) => {
      if (typeof phase?.[field] !== "string" || !phase[field].trim()) problems.push(`${at}.${field}: 비어 있습니다`);
    });
    if (!Array.isArray(phase?.missions) || phase.missions.length === 0) {
      problems.push(`${at}.missions: 미션이 1개 이상 있어야 합니다`);
      return;
    }
    phase.missions.forEach((mission, j) => {
      const repo = mission?.repo;
      if (typeof repo !== "string" || !repo.trim()) problems.push(`${at}.missions[${j}].repo: 비어 있습니다`);
      else if (repos.has(repo.toLowerCase())) problems.push(`${at}.missions[${j}].repo: '${repo}' 중복`);
      else repos.add(repo.toLowerCase());
      if (mission?.tags !== undefined && (!Array.isArray(mission.tags) || mission.tags.some((t) => typeof t !== "string"))) {
        problems.push(`${at}.missions[${j}].tags: 문자열 배열이어야 합니다`);
      }
    });
  });
  return problems;
};

/** journey에 들어 있는 모든 저장소 이름 (Codyssey 판정용). "소유자/이름"은 이름만 */
export const journeyRepoNames = (data) =>
  (data?.phases ?? []).flatMap(({ missions = [] }) => missions.map(({ repo }) => String(repo).split("/").pop()));

/** 저장소 지정 문자열("1-1" 또는 "2dion/CareBridge")과 프로젝트가 같은지 */
const matches = (repo, item) => {
  const key = repo.toLowerCase();
  return key.includes("/") ? item.fullName?.toLowerCase() === key : item.repoName?.toLowerCase() === key;
};

const byDate = (a, b) => new Date(a) - new Date(b);

/**
 * 단계 + 프로젝트 목록 → 화면에 그릴 Journey
 * 프로젝트 목록에서 못 찾은 미션도 이름 · 태그만으로 보여 준다 (found: false).
 */
export const buildJourney = (data, items = []) => {
  const phases = (data?.phases ?? []).map((phase) => {
    const missions = phase.missions.map(({ repo, tags = [] }) => {
      const item = items.find((candidate) => matches(repo, candidate));
      if (!item) {
        return { key: repo, name: repo.split("/").pop(), tags, found: false, summary: "", createdAt: null };
      }
      return {
        key: repo,
        name: item.name,
        tags,
        found: true,
        summary: summarize(item.description),
        createdAt: item.createdAt,
        url: item.url,
        homepage: item.homepage,
        isTeam: item.isTeam,
        isCurrent: item.isCurrent,
      };
    });

    const dates = missions.map(({ createdAt }) => createdAt).filter(Boolean).sort(byDate);
    return { ...phase, missions, start: dates[0] ?? null, end: dates.at(-1) ?? null };
  });

  const all = phases.flatMap(({ missions }) => missions);
  const dates = all.map(({ createdAt }) => createdAt).filter(Boolean).sort(byDate);
  return {
    title: data?.title ?? "",
    subtitle: data?.subtitle ?? "",
    phases,
    summary: {
      missions: all.length,
      phases: phases.length,
      start: dates[0] ?? null,
      end: dates.at(-1) ?? null,
      awards: phases.filter(({ award }) => award).length,
    },
  };
};

/** 두 날짜 사이 개월 수 (같은 달이면 1) */
export const monthSpan = (start, end) => {
  if (!start || !end) return 0;
  const a = new Date(start);
  const b = new Date(end);
  return (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth()) + 1;
};
