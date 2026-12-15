/**
 * 문의 메시지 전송 (Formspree)
 *   - endpoint가 비어 있으면 보내지 않고 { sent: false }
 *   - 함정 칸(_gotcha)이 채워져 있으면 봇으로 보고 보내지 않는다 ({ sent: false, spam: true })
 *   - 시간 초과(timeoutMs) · HTTP 오류는 예외로 알린다
 */

/** Formspree로 보낼 본문 만들기 (순수 함수, 테스트 대상)
 *  email 필드는 Formspree가 답장 주소(Reply-To)로 쓰고, _subject는 메일 제목이 된다. */
export const buildPayload = ({ name, email, message }, { subject } = {}) => ({
  name: name.trim(),
  email: email.trim(),
  message: message.trim(),
  ...(subject ? { _subject: `${subject} - ${name.trim()}` } : {}),
});

export const sendMessage = async (
  endpoint,
  values,
  { subject, honeypot = "", timeoutMs = 10000, fetchImpl = fetch } = {}
) => {
  if (!endpoint) return { sent: false };
  if (honeypot.trim() !== "") return { sent: false, spam: true };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(buildPayload(values, { subject })),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return { sent: true };
  } finally {
    clearTimeout(timer);
  }
};
