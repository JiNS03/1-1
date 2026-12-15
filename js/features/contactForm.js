/**
 * 문의 폼
 *   input / blur → contact.values · touched · errors 변경 → 필드별 에러 표시/숨김
 *   submit       → preventDefault → 전체 검사 → sending → Formspree 전송 → success | error
 *   스팸 봇 함정 칸(_gotcha)이 채워져 있으면 실제로 보내지 않는다 (봇에게는 성공처럼 보임)
 */
import { $, required } from "../core/dom.js";
import { updateSlice, watch } from "../core/store.js";
import { createValidators, validateAll, hasErrors, FIELDS } from "../domain/validators.js";
import { sendMessage } from "../api/contact.js";
import { CONFIG } from "../config.js";

const validators = createValidators({ messageMinLength: CONFIG.contact.messageMinLength });

const STATUS_TEXT = {
  idle: "",
  sending: "보내는 중...",
  error: "전송에 실패했습니다. 잠시 후 다시 시도해 주세요.",
};

const successText = (sent) =>
  sent ? "메시지가 전송되었습니다. 감사합니다!" : "입력이 확인되었습니다! (메일 전송 기능은 준비 중입니다)";

const EMPTY = Object.fromEntries(FIELDS.map((field) => [field, ""]));
const UNTOUCHED = Object.fromEntries(FIELDS.map((field) => [field, false]));

export const initContactForm = (store) => {
  const form = required("#contact-form");
  const statusEl = required("#form-status");
  const submit = required("#contact-submit");

  const setContact = (patch) => updateSlice(store, "contact", patch);

  const validateField = (field) => {
    const { values, errors } = store.getState().contact;
    setContact({ errors: { ...errors, [field]: validators[field](values[field]) } });
  };

  // 렌더: 필드별 에러 (건드린 필드만 표시)
  FIELDS.forEach((field) => {
    const input = form.elements[field];
    const wrapper = input.closest(".field");
    const message = $(`#${field}-error`);

    watch(
      store,
      (s) => `${s.contact.touched[field]}|${s.contact.errors[field]}`,
      () => {
        const { touched, errors } = store.getState().contact;
        const error = touched[field] ? errors[field] : "";
        wrapper.classList.toggle("invalid", Boolean(error));
        wrapper.classList.toggle("valid", touched[field] && !errors[field]);
        input.setAttribute("aria-invalid", String(Boolean(error)));
        message.textContent = error;
      }
    );
  });

  // 렌더: 전송 상태
  watch(
    store,
    (s) => `${s.contact.status}|${s.contact.sent}`,
    () => {
      const { status, sent } = store.getState().contact;
      statusEl.textContent = status === "success" ? successText(sent) : STATUS_TEXT[status];
      statusEl.classList.toggle("success", status === "success");
      statusEl.classList.toggle("error", status === "error");
      submit.disabled = status === "sending";
    }
  );

  // 이벤트: 입력할 때마다 값 저장, 이미 건드린 필드는 바로 다시 검사
  FIELDS.forEach((field) => {
    const input = form.elements[field];

    input.addEventListener("input", ({ target }) => {
      const { values, touched, status } = store.getState().contact;
      setContact({ values: { ...values, [field]: target.value }, status: status === "sending" ? status : "idle" });
      if (touched[field]) validateField(field);
    });

    input.addEventListener("blur", () => {
      const { touched } = store.getState().contact;
      setContact({ touched: { ...touched, [field]: true } });
      validateField(field);
    });
  });

  // 이벤트: 제출
  form.addEventListener("submit", async (event) => {
    event.preventDefault(); // 페이지 새로고침(기본 제출) 막기
    const { values, status } = store.getState().contact;
    if (status === "sending") return; // 중복 제출 방지

    const errors = validateAll(values, validators);
    setContact({ errors, touched: Object.fromEntries(FIELDS.map((field) => [field, true])) });

    if (hasErrors(errors)) {
      form.elements[FIELDS.find((field) => errors[field])].focus();
      return;
    }

    setContact({ status: "sending" });
    try {
      const { endpoint, subject, timeoutMs } = CONFIG.contact;
      const { sent, spam } = await sendMessage(endpoint, values, {
        subject,
        timeoutMs,
        honeypot: form.elements._gotcha?.value ?? "",
      });
      form.reset();
      // 봇(spam)에게도 평소와 같은 성공 문구를 보여 준다 → 걸러진 줄 모르게
      setContact({ status: "success", sent: sent || Boolean(spam), values: EMPTY, errors: EMPTY, touched: UNTOUCHED });
    } catch {
      setContact({ status: "error" });
    }
  });
};
