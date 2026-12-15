/**
 * 비공개 저장소 소개 데이터 (data/private-projects.json) 검증 · 변환 (순수 함수)
 *
 * 비공개 저장소는 GitHub API로 읽으려면 토큰이 필요하고, 토큰을 사이트에 넣으면 누구나 볼 수 있다.
 * 그래서 보여 줄 내용만 직접 적은 JSON 파일을 사용한다.
 */
const REQUIRED_TEXT = ["name", "title", "description", "language", "role", "period"];
const DATE = /^\d{4}-\d{2}-\d{2}/;

/** 항목 하나 검사 → 문제 목록 (비어 있으면 통과) */
export const validatePrivateProject = (entry) => {
  if (!entry || typeof entry !== "object" || Array.isArray(entry)) return ["객체가 아닙니다"];

  const problems = REQUIRED_TEXT.filter((key) => typeof entry[key] !== "string" || !entry[key].trim()).map(
    (key) => `${key}: 비어 있거나 문자열이 아닙니다`
  );
  if (!Array.isArray(entry.stack) || entry.stack.some((item) => typeof item !== "string")) {
    problems.push("stack: 문자열 배열이어야 합니다");
  }
  ["createdAt", "updatedAt"].forEach((key) => {
    if (!DATE.test(entry[key] ?? "") || Number.isNaN(new Date(entry[key]).getTime())) {
      problems.push(`${key}: YYYY-MM-DD 형식이어야 합니다`);
    }
  });
  if ("team" in entry && typeof entry.team !== "boolean") problems.push("team: true/false여야 합니다");
  if ("homepage" in entry && !/^https?:\/\//.test(entry.homepage)) problems.push("homepage: http(s) 주소여야 합니다");
  return problems;
};

/** 화면에서 쓰는 프로젝트 모양으로 (공개 저장소와 같은 모양 + 비공개 전용 정보) */
export const normalizePrivateProject = (entry, { isCodyssey = false } = {}) => ({
  name: entry.title,
  fullName: `private/${entry.name}`,
  owner: "",
  isTeam: entry.team === true,
  isPrivate: true,
  priority: 1, // 직접 고른 대표 작업물: 팀 참여 프로젝트 다음, 일반 저장소보다 앞
  description: entry.description.trim(),
  language: entry.language,
  stars: 0,
  url: "",
  homepage: entry.homepage ?? "",
  updatedAt: entry.updatedAt,
  createdAt: entry.createdAt,
  stack: entry.stack,
  role: entry.role,
  period: entry.period,
  isCodyssey,
});

/**
 * JSON 배열 → 검증을 통과한 항목만 변환. 실패한 항목은 건너뛰고 이유를 돌려준다.
 * @returns {{ items: object[], rejected: { index: number, name: string, problems: string[] }[] }}
 */
export const parsePrivateProjects = (data, { codysseyRepos = [] } = {}) => {
  if (!Array.isArray(data)) return { items: [], rejected: [{ index: -1, name: "", problems: ["배열이 아닙니다"] }] };

  return data.reduce(
    (acc, entry, index) => {
      const problems = validatePrivateProject(entry);
      if (problems.length) {
        acc.rejected.push({ index, name: entry?.name ?? "", problems });
      } else {
        const isCodyssey = codysseyRepos.some((repo) => repo.toLowerCase() === entry.name.toLowerCase());
        acc.items.push(normalizePrivateProject(entry, { isCodyssey }));
      }
      return acc;
    },
    { items: [], rejected: [] }
  );
};
