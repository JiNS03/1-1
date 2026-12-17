import { test } from "node:test";
import assert from "node:assert/strict";
import { createValidators, validateAll, hasErrors, EMAIL_PATTERN } from "../js/domain/validators.js";

const v = createValidators({ messageMinLength: 10 });

test("이름: 필수, 공백만 입력 불가, 30자 이하", () => {
  assert.match(v.name(""), /입력/);
  assert.match(v.name("   "), /입력/);
  assert.equal(v.name("홍길동"), "");
  assert.match(v.name("가".repeat(31)), /30자/);
});

test("이메일: 필수 + 형식", () => {
  assert.match(v.email(""), /입력/);
  for (const bad of ["abc", "abc@", "@naver.com", "a b@c.com", "a@b", "a@b.c"]) {
    assert.match(v.email(bad), /형식/, bad);
  }
  for (const good of ["tempera0925@naver.com", "you@example.com", " a.b-c@sub.domain.kr "]) {
    assert.equal(v.email(good), "", good);
  }
});

test("메시지: 필수, 10자 이상, 2000자 이하", () => {
  assert.match(v.message(""), /입력/);
  assert.match(v.message("짧은 글"), /10자 이상/);
  assert.equal(v.message("열 글자 이상의 메시지입니다"), "");
  assert.match(v.message("가".repeat(2001)), /2000자/);
});

test("최소 길이 설정값이 반영된다", () => {
  const custom = createValidators({ messageMinLength: 3 });
  assert.equal(custom.message("안녕!"), "");
});

test("validateAll / hasErrors", () => {
  const errors = validateAll({ name: "", email: "x", message: "" }, v);
  assert.equal(Object.keys(errors).length, 3);
  assert.equal(hasErrors(errors), true);

  const ok = validateAll({ name: "홍길동", email: "you@example.com", message: "포트폴리오 잘 봤습니다!" }, v);
  assert.equal(hasErrors(ok), false);
  assert.equal(hasErrors(validateAll({}, v)), true); // 값이 없어도 터지지 않음
});

test("EMAIL_PATTERN은 공백을 허용하지 않는다", () => {
  assert.equal(EMAIL_PATTERN.test("a @b.com"), false);
});
