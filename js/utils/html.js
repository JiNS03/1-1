const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

/**
 * API 응답처럼 밖에서 들어온 문자열을 innerHTML에 넣기 전에 이스케이프한다 (XSS 방지).
 * null / undefined 는 빈 문자열로 바꾼다.
 */
export const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, (ch) => ESCAPES[ch]);

/** http(s) 링크만 허용한다. 그 밖의 값(javascript: 등)은 "#"으로 바꾼다. */
export const safeUrl = (value) => {
  try {
    const url = new URL(String(value));
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "#";
  } catch {
    return "#";
  }
};
