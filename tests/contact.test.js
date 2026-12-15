import { test } from "node:test";
import assert from "node:assert/strict";
import { buildPayload, sendMessage } from "../js/api/contact.js";

const VALUES = { name: " 홍길동 ", email: " you@example.com ", message: " 포트폴리오 잘 봤습니다! " };
const URL = "https://script.google.com/macros/s/x/exec";

// Apps Script 응답 흉내: HTTP 상태 + JSON 본문
const res = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body });

// 호출 내용을 기록하는 가짜 fetch
const fakeFetch = (response) => {
  const calls = [];
  const impl = async (url, init) => {
    calls.push({ url, init });
    if (response instanceof Error) throw response;
    return response;
  };
  return { impl, calls };
};

test("buildPayload: 앞뒤 공백 제거", () => {
  assert.deepEqual(buildPayload(VALUES), {
    name: "홍길동",
    email: "you@example.com",
    message: "포트폴리오 잘 봤습니다!",
  });
});

test("sendMessage: endpoint가 없으면 보내지 않는다", async () => {
  const { impl, calls } = fakeFetch(res(200, { ok: true }));
  assert.deepEqual(await sendMessage("", VALUES, { fetchImpl: impl }), { sent: false });
  assert.equal(calls.length, 0);
});

test("sendMessage: 함정 칸이 채워져 있으면 봇으로 보고 보내지 않는다", async () => {
  const { impl, calls } = fakeFetch(res(200, { ok: true }));
  const result = await sendMessage(URL, VALUES, { honeypot: "http://spam", fetchImpl: impl });
  assert.deepEqual(result, { sent: false, spam: true });
  assert.equal(calls.length, 0);
});

test("sendMessage: text/plain으로 POST(사전 요청 없음)하고 ok:true면 sent: true", async () => {
  const { impl, calls } = fakeFetch(res(200, { ok: true }));
  assert.deepEqual(await sendMessage(URL, VALUES, { fetchImpl: impl }), { sent: true });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].init.method, "POST");
  assert.match(calls[0].init.headers["Content-Type"], /^text\/plain/);
  assert.deepEqual(JSON.parse(calls[0].init.body), buildPayload(VALUES));
});

test("sendMessage: 서버가 ok:false로 답하면 예외 (입력 오류 · 한도 초과 등)", async () => {
  await assert.rejects(sendMessage(URL, VALUES, { fetchImpl: fakeFetch(res(200, { ok: false, error: "rate" })).impl }), /server: rate/);
});

test("sendMessage: HTTP 오류 · 네트워크 오류는 예외", async () => {
  await assert.rejects(sendMessage(URL, VALUES, { fetchImpl: fakeFetch(res(500, {})).impl }), /HTTP 500/);
  await assert.rejects(sendMessage(URL, VALUES, { fetchImpl: fakeFetch(new TypeError("offline")).impl }), /offline/);
});

test("sendMessage: 시간 초과면 요청을 중단한다", async () => {
  const hanging = (url, { signal }) =>
    new Promise((_, reject) => signal.addEventListener("abort", () => reject(new Error("aborted"))));
  await assert.rejects(sendMessage(URL, VALUES, { timeoutMs: 20, fetchImpl: hanging }), /aborted/);
});
