import { test } from "node:test";
import assert from "node:assert/strict";
import { buildPayload, sendMessage } from "../js/api/contact.js";

const VALUES = { name: " 홍길동 ", email: " you@example.com ", message: " 포트폴리오 잘 봤습니다! " };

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

test("buildPayload: 앞뒤 공백 제거 + 제목(_subject)에 이름 포함", () => {
  assert.deepEqual(buildPayload(VALUES, { subject: "[포트폴리오] 새 문의" }), {
    name: "홍길동",
    email: "you@example.com",
    message: "포트폴리오 잘 봤습니다!",
    _subject: "[포트폴리오] 새 문의 - 홍길동",
  });
  assert.equal("_subject" in buildPayload(VALUES), false);
});

test("sendMessage: endpoint가 없으면 보내지 않는다", async () => {
  const { impl, calls } = fakeFetch({ ok: true });
  assert.deepEqual(await sendMessage("", VALUES, { fetchImpl: impl }), { sent: false });
  assert.equal(calls.length, 0);
});

test("sendMessage: 함정 칸이 채워져 있으면 봇으로 보고 보내지 않는다", async () => {
  const { impl, calls } = fakeFetch({ ok: true });
  const result = await sendMessage("https://formspree.io/f/x", VALUES, { honeypot: "http://spam", fetchImpl: impl });
  assert.deepEqual(result, { sent: false, spam: true });
  assert.equal(calls.length, 0);
});

test("sendMessage: JSON으로 POST하고 성공하면 sent: true", async () => {
  const { impl, calls } = fakeFetch({ ok: true });
  const result = await sendMessage("https://formspree.io/f/x", VALUES, { subject: "S", fetchImpl: impl });
  assert.deepEqual(result, { sent: true });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].init.method, "POST");
  assert.equal(calls[0].init.headers.Accept, "application/json");
  assert.deepEqual(JSON.parse(calls[0].init.body), buildPayload(VALUES, { subject: "S" }));
});

test("sendMessage: HTTP 오류 · 네트워크 오류는 예외", async () => {
  await assert.rejects(sendMessage("https://f", VALUES, { fetchImpl: fakeFetch({ ok: false, status: 422 }).impl }), /HTTP 422/);
  await assert.rejects(sendMessage("https://f", VALUES, { fetchImpl: fakeFetch(new TypeError("offline")).impl }), /offline/);
});

test("sendMessage: 시간 초과면 요청을 중단한다", async () => {
  const hanging = (url, { signal }) =>
    new Promise((_, reject) => signal.addEventListener("abort", () => reject(new Error("aborted"))));
  await assert.rejects(sendMessage("https://f", VALUES, { timeoutMs: 20, fetchImpl: hanging }), /aborted/);
});
