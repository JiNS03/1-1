/**
 * GitHub API 통신 계층: 요청 · 시간 초과 · 에러 분류 · 캐시만 담당한다.
 * 화면(문구, 스피너)은 모르는 상태로 두고, 결과나 GitHubError만 돌려준다.
 */
import { readJSON, writeJSON } from "../utils/storage.js";

/** 실패 종류를 구분하는 에러. UI는 kind를 보고 문구를 고른다. */
export class GitHubError extends Error {
  /**
   * @param {"rate-limit"|"not-found"|"http"|"timeout"|"network"|"parse"} kind
   */
  constructor(kind, message, { status = null, resetAt = null } = {}) {
    super(message);
    this.name = "GitHubError";
    this.kind = kind;
    this.status = status;
    this.resetAt = resetAt; // 요청 한도가 풀리는 시각 (Date)
  }
}

/** 응답 상태 코드·헤더 → 에러 종류 (응답이 정상이면 null) */
export const classifyResponse = ({ ok, status, headers }) => {
  if (ok) return null;
  // 공개 저장소 목록에서 403/429는 사실상 요청 한도 초과다 (비인증 시간당 60회)
  if (status === 403 || status === 429) {
    const reset = Number(headers.get("x-ratelimit-reset"));
    return new GitHubError("rate-limit", "GitHub API 요청 한도를 넘었습니다.", {
      status,
      resetAt: reset ? new Date(reset * 1000) : null,
    });
  }
  if (status === 404) return new GitHubError("not-found", "사용자를 찾을 수 없습니다.", { status });
  return new GitHubError("http", `서버 응답 오류 (HTTP ${status})`, { status });
};

const cacheKey = (user) => `gh-repos:${user}`;

/** 캐시가 TTL 안이면 data, 아니면 null */
export const readFreshCache = (user, ttlMs, now = Date.now()) => {
  const cached = readJSON(cacheKey(user), { type: "session" });
  if (!cached || !Array.isArray(cached.data)) return null;
  return now - cached.savedAt < ttlMs ? cached : null;
};

/** 시간이 지났어도 남아 있는 캐시 (요청 실패 시 대체용) */
export const readAnyCache = (user) => {
  const cached = readJSON(cacheKey(user), { type: "session" });
  return cached && Array.isArray(cached.data) ? cached : null;
};

/**
 * 공개 저장소 목록을 가져온다.
 * @param {string} user GitHub 아이디
 * @param {{ timeoutMs?: number, cacheTtlMs?: number, force?: boolean, fetchImpl?: typeof fetch }} options
 * @returns {Promise<{ data: object[], savedAt: number, fromCache: boolean }>}
 */
export const fetchRepos = async (user, { timeoutMs = 8000, cacheTtlMs = 0, force = false, fetchImpl = fetch } = {}) => {
  if (!force && cacheTtlMs > 0) {
    const cached = readFreshCache(user, cacheTtlMs);
    if (cached) return { ...cached, fromCache: true };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const url = `https://api.github.com/users/${encodeURIComponent(user)}/repos?per_page=100&sort=pushed`;

  let response;
  try {
    response = await fetchImpl(url, {
      headers: { Accept: "application/vnd.github+json" },
      signal: controller.signal,
    });
  } catch (err) {
    if (err.name === "AbortError") throw new GitHubError("timeout", "응답 시간이 초과되었습니다.");
    throw new GitHubError("network", "네트워크에 연결할 수 없습니다.");
  } finally {
    clearTimeout(timer);
  }

  const failure = classifyResponse(response);
  if (failure) throw failure;

  let data;
  try {
    data = await response.json();
  } catch {
    throw new GitHubError("parse", "응답을 해석할 수 없습니다.");
  }
  if (!Array.isArray(data)) throw new GitHubError("parse", "예상과 다른 응답 형식입니다.");

  const entry = { data, savedAt: Date.now() };
  writeJSON(cacheKey(user), entry, { type: "session" });
  return { ...entry, fromCache: false };
};
