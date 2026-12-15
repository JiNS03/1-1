import { test } from "node:test";
import assert from "node:assert/strict";
import { createStore, updateSlice, watch } from "../js/core/store.js";

test("setState: 객체/함수 모두 받고, 이전 상태와 함께 구독자에게 알린다", () => {
  const store = createStore({ a: 1, b: 2 });
  const calls = [];
  store.subscribe((state, prev) => calls.push([prev.a, state.a]));

  store.setState({ a: 10 });
  store.setState((s) => ({ a: s.a + 1 }));

  assert.deepEqual(store.getState(), { a: 11, b: 2 });
  assert.deepEqual(calls, [[1, 10], [10, 11]]);
});

test("updateSlice: 해당 조각만 새 객체로 바꾸고 나머지는 그대로", () => {
  const store = createStore({ ui: { open: false, x: 1 }, other: { y: 2 } });
  const before = store.getState();
  updateSlice(store, "ui", { open: true });
  const after = store.getState();

  assert.deepEqual(after.ui, { open: true, x: 1 });
  assert.notEqual(after.ui, before.ui); // 불변 업데이트
  assert.equal(after.other, before.other); // 다른 조각은 같은 참조
});

test("watch: 처음 한 번 그리고, 선택한 값이 바뀔 때만 다시 그린다", () => {
  const store = createStore({ theme: { mode: "light" }, ui: { open: false } });
  const renders = [];
  watch(store, (s) => s.theme, (theme) => renders.push(theme.mode));

  updateSlice(store, "ui", { open: true }); // 관계없는 변경 → 렌더 없음
  updateSlice(store, "theme", { mode: "dark" });

  assert.deepEqual(renders, ["light", "dark"]);
});

test("subscribe가 돌려준 함수로 구독 해제", () => {
  const store = createStore({ n: 0 });
  let count = 0;
  const unsubscribe = store.subscribe(() => count++);
  store.setState({ n: 1 });
  unsubscribe();
  store.setState({ n: 2 });
  assert.equal(count, 1);
});
