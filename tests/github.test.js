import { test } from "node:test";
import assert from "node:assert/strict";
import { classifyResponse, fetchRepos, GitHubError } from "../js/api/github.js";

const headers = (obj = {}) => ({ get: (key) => obj[key] ?? null });
const response = ({ ok = true, status = 200, body = [], hdrs = {} } = {}) => ({
  ok,
  status,
  headers: headers(hdrs),
  json: async () => body,
});

test("classifyResponse: 정상이면 null", () => {
  assert.equal(classifyResponse(response()), null);
});

test("classifyResponse: 403/429 → rate-limit, 초기화 시각 포함", () => {
  const err = classifyResponse(response({ ok: false, status: 403, hdrs: { "x-ratelimit-reset": "1800000000" } }));
  assert.equal(err.kind, "rate-limit");
  assert.equal(err.resetAt.getTime(), 1800000000 * 1000);
  assert.equal(classifyResponse(response({ ok: false, status: 429 })).kind, "rate-limit");
});

test("classifyResponse: 404 → not-found, 500 → http", () => {
  assert.equal(classifyResponse(response({ ok: false, status: 404 })).kind, "not-found");
  const err = classifyResponse(response({ ok: false, status: 500 }));
  assert.equal(err.kind, "http");
  assert.equal(err.status, 500);
});

test("fetchRepos: 성공 시 데이터 반환, 사용자 이름은 URL 인코딩", async () => {
  let calledUrl = "";
  const result = await fetchRepos("a b", {
    fetchImpl: async (url) => {
      calledUrl = url;
      return response({ body: [{ name: "x" }] });
    },
  });
  assert.deepEqual(result.data, [{ name: "x" }]);
  assert.equal(result.fromCache, false);
  assert.match(calledUrl, /users\/a%20b\/repos/);
});

test("fetchRepos: 403이면 GitHubError(rate-limit)를 던진다", async () => {
  await assert.rejects(
    fetchRepos("u", { fetchImpl: async () => response({ ok: false, status: 403 }) }),
    (err) => err instanceof GitHubError && err.kind === "rate-limit"
  );
});

test("fetchRepos: 네트워크 실패 → network", async () => {
  await assert.rejects(
    fetchRepos("u", { fetchImpl: async () => { throw new TypeError("Failed to fetch"); } }),
    (err) => err.kind === "network"
  );
});

test("fetchRepos: 응답이 늦으면 timeout", async () => {
  const neverResolves = (url, { signal }) =>
    new Promise((_, reject) => {
      signal.addEventListener("abort", () => reject(Object.assign(new Error("aborted"), { name: "AbortError" })));
    });
  await assert.rejects(fetchRepos("u", { timeoutMs: 30, fetchImpl: neverResolves }), (err) => err.kind === "timeout");
});

test("fetchRepos: 배열이 아닌 응답 → parse", async () => {
  await assert.rejects(
    fetchRepos("u", { fetchImpl: async () => response({ body: { message: "?" } }) }),
    (err) => err.kind === "parse"
  );
});
