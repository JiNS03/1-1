import { test } from "node:test";
import assert from "node:assert/strict";
import { escapeHTML, safeUrl } from "../js/utils/html.js";
import { daysAgo, formatDate } from "../js/utils/format.js";

test("escapeHTML: 태그·따옴표를 문자로 바꾼다 (XSS 방지)", () => {
  assert.equal(
    escapeHTML(`<img src=x onerror="alert('x')">&`),
    "&lt;img src=x onerror=&quot;alert(&#39;x&#39;)&quot;&gt;&amp;"
  );
  assert.equal(escapeHTML(null), "");
  assert.equal(escapeHTML(3), "3");
});

test("safeUrl: http(s)만 허용", () => {
  assert.equal(safeUrl("https://github.com/JiNS03"), "https://github.com/JiNS03");
  assert.equal(safeUrl("javascript:alert(1)"), "#");
  assert.equal(safeUrl("not a url"), "#");
});

test("daysAgo / formatDate", () => {
  const now = Date.parse("2026-12-15T12:00:00Z");
  assert.equal(daysAgo("2026-12-15T01:00:00Z", now), "오늘");
  assert.equal(daysAgo("2026-12-12T12:00:00Z", now), "3일 전");
  assert.equal(daysAgo("invalid", now), "-");
  assert.equal(formatDate("invalid"), "-");
});
