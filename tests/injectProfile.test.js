import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { injectProfile, validName, decodePhoto, PHOTO_PATH } from "../scripts/inject-profile.mjs";

const SAMPLE = `<title data-profile="title">JiNS | Portfolio</title>
<meta name="author" content="JiNS" data-profile="meta">
<a class="nav__logo">JiNS<span>.</span></a>
<h1>안녕하세요,<br><strong data-profile="name">JiNS</strong>입니다.</h1>
<img src="images/avatar.svg" alt="아바타" width="240" height="240" data-profile="photo">
<dd data-profile="name">JiNS</dd>
<a href="https://github.com/JiNS03">github.com/JiNS03</a>`;

test("injectProfile: 표시 지점만 이름으로 바꾸고 로고 · GitHub 아이디는 그대로", () => {
  const out = injectProfile(SAMPLE, { name: "홍길동" });
  assert.match(out, /<title data-profile="title">홍길동 \| Portfolio<\/title>/);
  assert.match(out, /<meta name="author" content="홍길동" data-profile="meta">/);
  assert.match(out, /<strong data-profile="name">홍길동<\/strong>입니다/);
  assert.match(out, /<dd data-profile="name">홍길동<\/dd>/);
  assert.match(out, /JiNS<span>\.<\/span>/); // 로고
  assert.match(out, /github\.com\/JiNS03/); // GitHub 아이디
  assert.match(out, /src="images\/avatar\.svg"/); // 사진 없으면 아바타 유지
});

test("injectProfile: 사진이 있으면 img를 프로필 사진으로", () => {
  const out = injectProfile(SAMPLE, { name: "홍길동", photo: true });
  assert.match(out, new RegExp(`src="${PHOTO_PATH}" alt="홍길동의 프로필 사진" width="480" height="480"`));
});

test("injectProfile: 이름이 없거나 이상하면 아무것도 바꾸지 않는다", () => {
  assert.equal(injectProfile(SAMPLE, {}), SAMPLE);
  assert.equal(injectProfile(SAMPLE, { name: "" }), SAMPLE);
  assert.equal(injectProfile(SAMPLE, { name: "<script>" }), SAMPLE);
  assert.equal(validName("a\nb"), false);
  assert.equal(validName("가".repeat(31)), false);
});

test("injectProfile: 이름의 특수문자는 이스케이프", () => {
  assert.match(injectProfile(SAMPLE, { name: `Kim "J" & Co` }), /Kim &quot;J&quot; &amp; Co/);
});

test("decodePhoto: JPEG만 받는다", () => {
  const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00]).toString("base64");
  assert.ok(decodePhoto(jpeg));
  assert.equal(decodePhoto(Buffer.from("not an image").toString("base64")), null);
  assert.equal(decodePhoto(undefined), null);
});

test("index.html: 표시 지점이 모두 있고, 저장소에는 가린 값만 있다", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.equal((html.match(/data-profile="name"/g) ?? []).length, 4);
  assert.equal((html.match(/data-profile="meta"/g) ?? []).length, 4);
  assert.match(html, /data-profile="title"/);
  assert.match(html, /<img src="images\/avatar\.svg"[^>]*data-profile="photo"/);
  const out = injectProfile(html, { name: "테스트이름", photo: true });
  assert.equal((out.match(/테스트이름/g) ?? []).length, 4 + 4 + 1 + 1); // 본문 4 + 메타 4 + 제목 1 + 사진 alt 1
});
