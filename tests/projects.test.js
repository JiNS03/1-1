import { test } from "node:test";
import assert from "node:assert/strict";
import {
  normalizeRepo,
  selectVisibleRepos,
  filterByLanguage,
  languageOptions,
  computeStats,
  summarize,
  codysseyTimeline,
  isCodysseyRepo,
  buildProjectList,
  ALL,
  NO_LANGUAGE,
} from "../js/domain/projects.js";

const repo = (overrides = {}) => ({
  name: "demo",
  description: null,
  language: "Python",
  stargazers_count: 0,
  html_url: "https://github.com/JiNS03/demo",
  pushed_at: "2026-11-01T00:00:00Z",
  created_at: "2026-10-01T00:00:00Z",
  fork: false,
  archived: false,
  ...overrides,
});

test("normalizeRepo: 필요한 값만 꺼내고 빈 값은 기본값으로", () => {
  const item = normalizeRepo(repo({ description: "  Codyssey E1-1: 설명  ", language: null }));
  assert.equal(item.description, "Codyssey E1-1: 설명");
  assert.equal(item.language, NO_LANGUAGE);
  assert.equal(item.isCodyssey, true);
  assert.equal(item.url, "https://github.com/JiNS03/demo");
  assert.equal("fork" in item, false);
});

test("selectVisibleRepos: 포크 · 보관 · 숨김 저장소 제외", () => {
  const items = selectVisibleRepos(
    [repo({ name: "a" }), repo({ name: "b", fork: true }), repo({ name: "c", archived: true }), repo({ name: "test" })],
    { hiddenRepos: ["test"] }
  );
  assert.deepEqual(items.map((i) => i.name), ["a"]);
});

test("selectVisibleRepos: 설명 있는 저장소가 먼저, 그다음 최근 업데이트 순", () => {
  const items = selectVisibleRepos([
    repo({ name: "old-no-desc", pushed_at: "2026-01-01T00:00:00Z" }),
    repo({ name: "new-no-desc", pushed_at: "2026-12-01T00:00:00Z" }),
    repo({ name: "old-desc", description: "x", pushed_at: "2026-02-01T00:00:00Z" }),
    repo({ name: "new-desc", description: "y", pushed_at: "2026-11-01T00:00:00Z" }),
  ]);
  assert.deepEqual(items.map((i) => i.name), ["new-desc", "old-desc", "new-no-desc", "old-no-desc"]);
});

test("filterByLanguage / languageOptions", () => {
  const items = selectVisibleRepos([
    repo({ name: "p1" }),
    repo({ name: "p2" }),
    repo({ name: "js", language: "JavaScript" }),
    repo({ name: "none", language: null }),
  ]);
  assert.equal(filterByLanguage(items, ALL).length, 4);
  assert.deepEqual(filterByLanguage(items, "Python").map((i) => i.name).sort(), ["p1", "p2"]);
  assert.deepEqual(filterByLanguage(items, "Go"), []);

  const options = languageOptions(items);
  assert.deepEqual(options[0], { language: ALL, count: 4 });
  assert.deepEqual(
    options.slice(1).map(({ language, count }) => `${language}:${count}`),
    ["JavaScript:1", "Python:2", "기타:1"]
  );
});

test("computeStats: 언어 수에서 '기타'는 제외, 가장 최근 업데이트", () => {
  const items = selectVisibleRepos([
    repo({ name: "a", description: "Codyssey E1-1: x", pushed_at: "2026-11-03T00:00:00Z" }),
    repo({ name: "b", language: "JavaScript", pushed_at: "2026-12-15T00:00:00Z" }),
    repo({ name: "c", language: null }),
  ]);
  assert.deepEqual(computeStats(items), {
    repos: 3,
    languages: 2,
    missions: 1,
    lastPushedAt: "2026-12-15T00:00:00Z",
  });
  assert.deepEqual(computeStats([]), { repos: 0, languages: 0, missions: 0, lastPushedAt: null });
});

test("summarize: 'Codyssey 미션명:' 또는 ' - ' 앞부분 제거", () => {
  assert.equal(summarize("Codyssey E1-3: AI 계산기"), "AI 계산기");
  assert.equal(summarize("Codyssey E1-2 - Python 퀴즈 게임"), "Python 퀴즈 게임");
  assert.equal(summarize("일반 설명: 콜론 포함"), "일반 설명: 콜론 포함");
});

test("isCodysseyRepo: 지정 목록(대소문자 무시) 또는 설명의 'Codyssey'", () => {
  const list = ["C1", "A-1", "E1-1"];
  assert.equal(isCodysseyRepo({ name: "c1", description: null }, list), true);
  assert.equal(isCodysseyRepo({ name: "e1-1", description: "" }, list), true);
  assert.equal(isCodysseyRepo({ name: "1-1", description: "Codyssey 1-1: 포트폴리오" }, list), true);
  assert.equal(isCodysseyRepo({ name: "C-", description: null }, list), false); // 비슷한 이름은 제외
  assert.equal(isCodysseyRepo({ name: "Naru", description: "앱" }, list), false);
});

test("selectVisibleRepos: codysseyRepos 목록이 배지·타임라인에 반영된다", () => {
  const items = selectVisibleRepos(
    [
      repo({ name: "A-1", created_at: "2026-08-20T00:00:00Z" }),
      repo({ name: "C1", created_at: "2026-07-10T00:00:00Z" }),
      repo({ name: "Personal", created_at: "2026-06-01T00:00:00Z" }),
    ],
    { codysseyRepos: ["C1", "A-1"] }
  );
  assert.deepEqual(items.filter((i) => i.isCodyssey).map((i) => i.name).sort(), ["A-1", "C1"]);
  const timeline = codysseyTimeline(items);
  assert.deepEqual(timeline.map((t) => t.name), ["C1", "A-1"]);
  assert.equal(timeline[0].summary, ""); // 설명이 없으면 빈 요약
});

const teamRepo = repo({
  name: "CareBridge",
  full_name: "2dion/CareBridge",
  owner: { login: "2dion" },
  description: "대전 코디세이 AI 네이티브 1기 Final Project",
  language: "TypeScript",
  archived: true,
  homepage: "https://carebridge-booth.vercel.app",
  pushed_at: "2026-12-07T00:00:00Z",
  created_at: "2026-10-20T00:00:00Z",
});
const mine = (name, extra = {}) => repo({ name, full_name: `JiNS03/${name}`, owner: { login: "JiNS03" }, ...extra });

test("buildProjectList: 참여 프로젝트는 보관 상태여도 포함, 맨 앞 고정, Team 표시", () => {
  const items = buildProjectList(
    { own: [mine("A-1", { description: "x", pushed_at: "2026-12-30T00:00:00Z" })], extra: [teamRepo] },
    { user: "JiNS03" }
  );
  assert.deepEqual(items.map((i) => i.name), ["CareBridge", "A-1"]);
  const [team, own] = items;
  assert.equal(team.isTeam, true);
  assert.equal(team.priority, 2);
  assert.equal(team.owner, "2dion");
  assert.equal(team.isCodyssey, true); // 한글 '코디세이'도 인식
  assert.equal(team.homepage, "https://carebridge-booth.vercel.app");
  assert.equal(own.isTeam, false);
});

test("buildProjectList: 같은 저장소가 양쪽에 있으면 한 번만", () => {
  const items = buildProjectList(
    { own: [mine("A-1")], extra: [mine("A-1")] },
    { user: "JiNS03" }
  );
  assert.equal(items.length, 1);
});

test("computeStats: 공개 저장소 수 · 마지막 업데이트는 내 저장소만, 미션 수는 팀 포함", () => {
  const items = buildProjectList(
    { own: [mine("A-1", { pushed_at: "2026-11-01T00:00:00Z" }), mine("B-1")], extra: [teamRepo] },
    { user: "JiNS03", codysseyRepos: ["A-1"] }
  );
  const stats = computeStats(items);
  assert.equal(stats.repos, 2);
  assert.equal(stats.missions, 2); // A-1 + CareBridge
  assert.equal(stats.languages, 2); // Python + TypeScript
  assert.equal(stats.lastPushedAt, "2026-11-01T00:00:00Z"); // 팀 저장소(12/07)는 제외
});

test("currentRepo: 지금 보고 있는 저장소만 isCurrent (대소문자 무시)", () => {
  const items = buildProjectList(
    { own: [mine("1-1"), mine("A-1")], extra: [teamRepo] },
    { user: "JiNS03", currentRepo: "1-1" }
  );
  assert.deepEqual(items.filter((i) => i.isCurrent).map((i) => i.name), ["1-1"]);
  assert.equal(normalizeRepo(repo({ name: "E1-1" }), { currentRepo: "e1-1" }).isCurrent, true);
  assert.equal(normalizeRepo(repo({ name: "E1-1" })).isCurrent, false); // 설정이 없으면 표시 안 함
});

test("codysseyTimeline: Codyssey 저장소만, 만든 날짜순", () => {
  const items = selectVisibleRepos([
    repo({ name: "E1-2", description: "Codyssey E1-2 - 퀴즈", created_at: "2026-11-10T00:00:00Z" }),
    repo({ name: "other", description: "개인 프로젝트" }),
    repo({ name: "e1-1", description: "Codyssey E1-1: 워크스테이션", created_at: "2026-11-03T00:00:00Z" }),
  ]);
  const timeline = codysseyTimeline(items);
  assert.deepEqual(timeline.map((t) => t.name), ["e1-1", "E1-2"]);
  assert.equal(timeline[0].summary, "워크스테이션");
});
