/**
 * 사이트에 함께 배포된 JSON 파일 읽기 (예: data/private-projects.json)
 */
export const fetchLocalJSON = async (url, { timeoutMs = 5000, fetchImpl = fetch } = {}) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(url, { signal: controller.signal });
    if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
};
