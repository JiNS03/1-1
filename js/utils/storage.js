/**
 * localStorage / sessionStorage 안전 래퍼.
 * 사생활 보호 모드나 저장소 차단 환경에서는 접근만 해도 예외가 나므로,
 * 실패하면 조용히 기본값을 돌려준다 (기능은 이번 방문에만 동작).
 */
const area = (type) => {
  try {
    return type === "session" ? window.sessionStorage : window.localStorage;
  } catch {
    return null;
  }
};

export const readItem = (key, { type = "local" } = {}) => {
  try {
    return area(type)?.getItem(key) ?? null;
  } catch {
    return null;
  }
};

export const writeItem = (key, value, { type = "local" } = {}) => {
  try {
    area(type)?.setItem(key, value);
    return true;
  } catch {
    return false;
  }
};

export const readJSON = (key, options) => {
  const raw = readItem(key, options);
  if (raw === null) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export const writeJSON = (key, value, options) => writeItem(key, JSON.stringify(value), options);
