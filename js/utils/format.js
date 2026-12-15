const DAY_MS = 24 * 60 * 60 * 1000;

/** "2026-11-19T..." → "2026년 11월 19일" (잘못된 날짜는 "-") */
export const formatDate = (iso) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("ko-KR", { year: "numeric", month: "short", day: "numeric" });
};

/** 며칠 전인지: 0일 → "오늘", 그 외 "N일 전" */
export const daysAgo = (iso, now = Date.now()) => {
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return "-";
  const days = Math.floor((now - time) / DAY_MS);
  return days <= 0 ? "오늘" : `${days}일 전`;
};

/** 시:분 (요청 한도 초기화 시각 안내용) */
export const formatTime = (date) =>
  date.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" });
