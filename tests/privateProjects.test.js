import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { validatePrivateProject, parsePrivateProjects } from "../js/domain/privateProjects.js";
import { buildProjectList, computeStats } from "../js/domain/projects.js";

const valid = {
  name: "Naru",
  title: "나루 (Naru)",
  description: "안드로이드 앱",
  language: "Kotlin",
  stack: ["Kotlin"],
  role: "개인 프로젝트",
  period: "2026.12",
  createdAt: "2026-12-04",
  updatedAt: "2026-12-14",
};

test("실제 data/private-projects.json 이 모두 형식에 맞다", async () => {
  const raw = await readFile(new URL("../data/private-projects.json", import.meta.url), "utf8");
  const { items, rejected } = parsePrivateProjects(JSON.parse(raw));
  assert.deepEqual(rejected, []);
  assert.deepEqual(items.map((i) => i.fullName), ["private/Naru", "private/Face_recognition", "private/CERT"]);
  assert.equal(items.find((i) => i.fullName === "private/CERT").isTeam, true);
});

test("validatePrivateProject: 필수 항목 · 날짜 · 타입 검사", () => {
  assert.deepEqual(validatePrivateProject(valid), []);
  assert.match(validatePrivateProject({ ...valid, title: "" }).join(), /title/);
  assert.match(validatePrivateProject({ ...valid, stack: "Kotlin" }).join(), /stack/);
  assert.match(validatePrivateProject({ ...valid, createdAt: "12월 4일" }).join(), /createdAt/);
  assert.match(validatePrivateProject({ ...valid, team: "yes" }).join(), /team/);
  assert.match(validatePrivateProject({ ...valid, homepage: "javascript:alert(1)" }).join(), /homepage/);
  assert.deepEqual(validatePrivateProject(null), ["객체가 아닙니다"]);
});

test("parsePrivateProjects: 잘못된 항목만 건너뛰고 나머지는 사용", () => {
  const { items, rejected } = parsePrivateProjects([valid, { ...valid, name: "Bad", description: "" }]);
  assert.equal(items.length, 1);
  assert.equal(rejected[0].name, "Bad");
  assert.equal(items[0].isPrivate, true);
  assert.equal(items[0].url, ""); // 비공개 저장소 링크는 만들지 않는다
  assert.equal(parsePrivateProjects({}).items.length, 0);
});

test("buildProjectList: 정렬은 참여 → 비공개 대표 → 일반, 공개 통계에서는 비공개 제외", () => {
  const { items: privates } = parsePrivateProjects([valid]);
  const list = buildProjectList(
    {
      own: [{ name: "A-1", full_name: "JiNS03/A-1", owner: { login: "JiNS03" }, description: "x", language: "Python", pushed_at: "2026-12-30T00:00:00Z", created_at: "2026-08-01T00:00:00Z" }],
      extra: [{ name: "CareBridge", full_name: "2dion/CareBridge", owner: { login: "2dion" }, description: "코디세이", language: "TypeScript", pushed_at: "2026-12-07T00:00:00Z", created_at: "2026-10-20T00:00:00Z" }],
      privates,
    },
    { user: "JiNS03" }
  );
  assert.deepEqual(list.map((i) => i.name), ["CareBridge", "나루 (Naru)", "A-1"]);
  const stats = computeStats(list);
  assert.equal(stats.repos, 1);
  assert.equal(stats.languages, 3);
});

test("buildProjectList: 같은 이름의 공개 저장소가 생기면 비공개 소개 대신 공개 저장소를 쓴다", () => {
  const { items: privates } = parsePrivateProjects([valid]);
  const list = buildProjectList(
    { own: [{ name: "Naru", full_name: "JiNS03/Naru", owner: { login: "JiNS03" }, language: "Kotlin", pushed_at: "2026-12-14T00:00:00Z" }], privates },
    { user: "JiNS03" }
  );
  assert.equal(list.length, 1);
  assert.equal(list[0].isPrivate, false);
});
