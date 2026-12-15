/**
 * 포트폴리오 연락 폼 → 메일 발송 (Google Apps Script 웹 앱)
 *
 * 사이트(js/api/contact.js)가 이 웹 앱 주소로 {name, email, message}를 POST하면
 * 내 Gmail 계정이 TO 주소로 평범한 메일을 보낸다. 답장 주소(Reply-To)는 방문자 이메일.
 *
 * 배포: script.google.com → 새 프로젝트 → 이 코드 붙여넣기 → testMail 한 번 실행(권한 허용)
 *       → 배포 > 새 배포 > 웹 앱 (실행: 나 / 액세스: 모든 사용자) → 나온 /exec 주소를 config.js에
 * 코드를 고친 뒤에는 배포 > 배포 관리 > 수정 > 새 버전 으로 다시 배포해야 반영된다.
 */
const TO = "tempera0925@naver.com";      // 메일을 받을 주소
const SENDER_NAME = "포트폴리오 문의";     // 보낸 사람 이름으로 표시
const SITE = "https://jins03.github.io/1-1/";
const LIMIT = { name: 30, email: 254, message: 2000, minMessage: 10 };
const RATE = { max: 10, windowSec: 600 }; // 10분에 최대 10통 (폭주 방지)
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function doPost(e) {
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || "{}");

    // 스팸 봇 함정 칸이 채워져 있으면 보내지 않고 성공처럼 응답
    if (data._gotcha) return reply({ ok: true });

    const name = String(data.name || "").trim().slice(0, LIMIT.name);
    const email = String(data.email || "").trim().slice(0, LIMIT.email);
    const message = String(data.message || "").trim().slice(0, LIMIT.message);
    if (!name || !EMAIL_PATTERN.test(email) || message.length < LIMIT.minMessage) {
      return reply({ ok: false, error: "invalid" });
    }

    if (!takeRateSlot()) return reply({ ok: false, error: "rate" });

    MailApp.sendEmail({
      to: TO,
      replyTo: email,
      name: SENDER_NAME,
      subject: "[포트폴리오] " + name + "님의 문의",
      body: [
        name + " (" + email + ") 님이 보낸 메시지입니다.",
        "",
        message,
        "",
        "-- " + SITE,
        "포트폴리오 연락 폼에서 보낸 메일입니다. 답장하면 보낸 분에게 바로 갑니다.",
      ].join("\n"),
    });
    return reply({ ok: true });
  } catch (err) {
    console.error(err);
    return reply({ ok: false, error: "server" });
  }
}

/** 주소를 브라우저로 열었을 때 동작 확인용 */
function doGet() {
  return reply({ ok: true, service: "portfolio-contact" });
}

/** 10분 동안 보낸 수를 세어, 한도를 넘으면 false */
function takeRateSlot() {
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const cache = CacheService.getScriptCache();
    const count = Number(cache.get("sent") || 0);
    if (count >= RATE.max) return false;
    cache.put("sent", String(count + 1), RATE.windowSec);
    return true;
  } finally {
    lock.releaseLock();
  }
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** 처음 한 번 실행해서 메일 보내기 권한을 허용하고, 실제로 메일이 오는지 확인 */
function testMail() {
  const res = doPost({
    postData: { contents: JSON.stringify({ name: "테스트", email: TO, message: "Apps Script 연결 테스트 메일입니다." }) },
  });
  console.log(res.getContent());
}
