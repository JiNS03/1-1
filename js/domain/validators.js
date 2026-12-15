/**
 * 문의 폼 유효성 검사 (순수 함수). 통과하면 "", 실패하면 에러 문구를 돌려준다.
 */
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const FIELDS = ["name", "email", "message"];

export const createValidators = ({ messageMinLength = 10 } = {}) => ({
  name: (value) => {
    const text = value.trim();
    if (!text) return "이름을 입력해 주세요.";
    return text.length <= 30 ? "" : "이름은 30자 이하로 입력해 주세요.";
  },
  email: (value) => {
    const text = value.trim();
    if (!text) return "이메일을 입력해 주세요.";
    return EMAIL_PATTERN.test(text) ? "" : "올바른 이메일 형식이 아닙니다. (예: you@example.com)";
  },
  message: (value) => {
    const text = value.trim();
    if (!text) return "메시지를 입력해 주세요.";
    if (text.length < messageMinLength) return `메시지는 ${messageMinLength}자 이상 입력해 주세요.`;
    return text.length <= 2000 ? "" : "메시지는 2000자 이하로 입력해 주세요.";
  },
});

/** 모든 필드 검사 → { name: "", email: "...", message: "" } */
export const validateAll = (values, validators) =>
  Object.fromEntries(FIELDS.map((field) => [field, validators[field](values[field] ?? "")]));

export const hasErrors = (errors) => Object.values(errors).some(Boolean);
