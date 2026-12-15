/**
 * 문의 메시지 전송 (Google Apps Script 웹 앱 → 내 Gmail이 메일 발송)
 *   서버 코드: server/contact-mail.gs
 *   - endpoint가 비어 있으면 보내지 않고 { sent: false }
 *   - 함정 칸(_gotcha)이 채워져 있으면 봇으로 보고 보내지 않는다 ({ sent: false, spam: true })
 *   - 시간 초과(timeoutMs) · HTTP 오류 · 서버가 ok:false로 답하면 예외
 *
 * Content-Type을 text/plain으로 보내는 이유: Apps Script는 CORS 사전 요청(OPTIONS)에 답하지 못한다.
 * text/plain은 '단순 요청'이라 사전 요청 없이 바로 POST되고, 본문은 서버에서 JSON.parse 한다.
 */

/** 보낼 본문 만들기 (순수 함수, 테스트 대상) */
export const buildPayload = ({ name, email, message }) => ({
  name: name.trim(),
  email: email.trim(),
  message: message.trim(),
});

export const sendMessage = async (
  endpoint,
  values,
  { honeypot = "", timeoutMs = 10000, fetchImpl = fetch } = {}
) => {
  if (!endpoint) return { sent: false };
  if (honeypot.trim() !== "") return { sent: false, spam: true };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(endpoint, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(buildPayload(values)),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const result = await response.json();
    if (!result.ok) throw new Error(`server: ${result.error ?? "unknown"}`);
    return { sent: true };
  } finally {
    clearTimeout(timer);
  }
};
