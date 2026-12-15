import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { validateJourney, journeyRepoNames, buildJourney, monthSpan } from "../js/domain/journey.js";
import { buildProjectList } from "../js/domain/projects.js";
import { initialTheme } from "../js/features/theme.js";

const realJourney = JSON.parse(await readFile(new URL("../data/journey.json", import.meta.url), "utf8"));

const repo = (name, extra = {}) => ({
  name,
  full_name: `JiNS03/${name}`,
  owner: { login: "JiNS03" },
  description: null,
  language: "Python",
  html_url: `https://github.com/JiNS03/${name}`,
  pushed_at: "2026-11-01T00:00:00Z",
  created_at: "2026-11-01T00:00:00Z",
  ...extra,
});

test("실제 data/journey.json 이 형식에 맞고, 요청한 저장소가 모두 들어 있다", () => {
  assert.deepEqual(validateJourney(realJourney), []);
  const names = journeyRepoNames(realJourney);
  for (const name of ["C1", "C2", "C3", "A-1", "A-2", "A-3", "B-1", "B-2", "CareBridge", "E1-1", "E1-2", "E1-3", "1-1"]) {
    assert.ok(names.includes(name), name);
  }
});

test("validateJourney: 키 형식 · 중복 · 빈 미션 · 태그 타입 검사", () => {
  const phase = { key: "C", title: "t", summary: "s", icon: "fa-x", missions: [{ repo: "C1" }] };
  assert.deepEqual(validateJourney({ phases: [phase] }), []);
  assert.match(validateJourney({ phases: [{ ...phase, key: "c" }] }).join(), /key/);
  assert.match(validateJourney({ phases: [phase, phase] }).join(), /중복/);
  assert.match(validateJourney({ phases: [{ ...phase, missions: [] }] }).join(), /missions/);
  assert.match(validateJourney({ phases: [{ ...phase, missions: [{ repo: "C1", tags: "x" }] }] }).join(), /tags/);
  assert.deepEqual(validateJourney(null), ["phases 배열이 없습니다"]);
});

test("buildJourney: 미션에 날짜·요약을 합치고 단계 기간과 전체 요약을 계산", () => {
  const data = {
    title: "T",
    subtitle: "S",
    phases: [
      { key: "C", title: "c", summary: "s", icon: "i", missions: [{ repo: "C1", tags: ["a"] }, { repo: "C2" }] },
      { key: "F", title: "f", summary: "s", icon: "i", award: "상", missions: [{ repo: "2dion/CareBridge" }] },
    ],
  };
  const items = buildProjectList(
    {
      own: [
        repo("C1", { description: "Codyssey C1: 메일 초안", created_at: "2026-07-02T00:00:00Z" }),
        repo("C2", { created_at: "2026-07-05T00:00:00Z" }),
      ],
      extra: [repo("CareBridge", { full_name: "2dion/CareBridge", owner: { login: "2dion" }, created_at: "2026-10-20T00:00:00Z" })],
    },
    { user: "JiNS03" }
  );
  const journey = buildJourney(data, items);

  const [c, f] = journey.phases;
  assert.equal(c.missions[0].summary, "메일 초안");
  assert.deepEqual(c.missions[0].tags, ["a"]);
  assert.equal(c.start, "2026-07-02T00:00:00Z");
  assert.equal(c.end, "2026-07-05T00:00:00Z");
  assert.equal(f.missions[0].isTeam, true); // "소유자/이름"은 전체 이름으로 찾는다
  assert.deepEqual(journey.summary, {
    missions: 3,
    phases: 2,
    start: "2026-07-02T00:00:00Z",
    end: "2026-10-20T00:00:00Z",
    awards: 1,
  });
});

test("실제 journey.json: Final Project까지 네이티브 과정, E1부터 올인원 과정", () => {
  const journey = buildJourney(realJourney, []);
  assert.deepEqual(
    journey.courses.map(({ title, phases }) => [title, phases.map((p) => p.key)]),
    [["네이티브 과정", ["C", "A", "B", "F"]], ["올인원 과정", ["E1", "W"]]]
  );
  // STEP 번호는 과정이 바뀌어도 이어진다
  assert.deepEqual(journey.courses[1].phases.map((p) => p.step), [5, 6]);
});

test("validateJourney: 단계의 course는 courses에 있어야 한다", () => {
  const phase = { key: "C", title: "t", summary: "s", icon: "i", course: "x", missions: [{ repo: "C1" }] };
  assert.match(validateJourney({ courses: [{ key: "native", title: "네이티브 과정" }], phases: [phase] }).join(), /course/);
  assert.deepEqual(validateJourney({ courses: [{ key: "x", title: "X" }], phases: [phase] }), []);
  assert.match(validateJourney({ courses: [{ key: "", title: "" }], phases: [phase] }).join(), /courses\[0\]/);
});

test("buildJourney: courses가 없으면 이름 없는 묶음 하나로", () => {
  const journey = buildJourney({ phases: [{ key: "C", title: "c", summary: "s", icon: "i", missions: [{ repo: "C1" }] }] }, []);
  assert.equal(journey.courses.length, 1);
  assert.equal(journey.courses[0].title, "");
  assert.equal(journey.courses[0].missions, 1);
});

test("buildJourney: 목록에서 못 찾은 미션도 이름과 태그로 표시 (found: false)", () => {
  const journey = buildJourney({ phases: [{ key: "C", title: "c", summary: "s", icon: "i", missions: [{ repo: "C9", tags: ["x"] }] }] }, []);
  const [mission] = journey.phases[0].missions;
  assert.equal(mission.found, false);
  assert.equal(mission.name, "C9");
  assert.equal(journey.summary.start, null);
});

test("monthSpan: 시작 달과 끝 달을 모두 포함한 개월 수", () => {
  assert.equal(monthSpan("2026-07-02", "2026-12-15"), 6);
  assert.equal(monthSpan("2026-07-02", "2026-07-30"), 1);
  assert.equal(monthSpan(null, "2026-07-30"), 0);
});

test("initialTheme: 기본은 라이트, 저장값 우선, followSystem일 때만 시스템 설정", () => {
  assert.deepEqual(initialTheme({ saved: null, followSystem: false, systemDark: true }), { mode: "light", source: "default" });
  assert.deepEqual(initialTheme({ saved: "dark", followSystem: false, systemDark: false }), { mode: "dark", source: "user" });
  assert.deepEqual(initialTheme({ saved: "weird", followSystem: true, systemDark: true }), { mode: "dark", source: "system" });
});
