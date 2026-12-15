/**
 * 문의 메시지 전송 (Formspree). endpoint가 비어 있으면 { sent: false }.
 */
export const sendMessage = async (endpoint, values, { fetchImpl = fetch } = {}) => {
  if (!endpoint) return { sent: false };

  const response = await fetchImpl(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(values),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return { sent: true };
};
