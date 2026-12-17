/**
 * 배포용 개인정보 넣기 (GitHub Actions에서만 실행)
 *
 * 저장소에는 실명과 사진을 두지 않는다. index.html의 표시 지점(data-profile)에는 가린 값(JiNS · 아바타)이 들어 있고,
 * 배포할 때만 이 스크립트가 저장소 Secrets의 실제 값으로 바꾼다.
 *   PROFILE_NAME      : 실제 이름
 *   PROFILE_PHOTO_B64 : 프로필 사진(JPEG)을 base64로 인코딩한 문자열
 * 값이 없으면 아무것도 바꾸지 않는다 → 가린 상태로 배포된다.
 *
 * 표시 지점:
 *   data-profile="name"  : 요소 안의 글자를 이름으로 교체
 *   data-profile="title" : <title> 안의 'JiNS'를 이름으로
 *   data-profile="meta"  : content 속성 안의 'JiNS'를 이름으로
 *   data-profile="photo" : <img>를 프로필 사진으로 (src · alt · 크기)
 */
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const MASK = "JiNS";
export const PHOTO_PATH = "images/profile.jpg";

const escapeHTML = (value) =>
  value.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);

/** 이름 검사: 비어 있지 않고, 줄바꿈 · 꺾쇠 없이 30자 이하 */
export const validName = (name) =>
  typeof name === "string" && name.trim().length > 0 && name.trim().length <= 30 && !/[\r\n<>]/.test(name);

/**
 * HTML 안의 표시 지점을 실제 값으로 바꾼다 (순수 함수, 테스트 대상)
 * @param {string} html
 * @param {{ name?: string, photo?: boolean }} profile  photo: 사진 파일을 함께 배포하는지
 */
export const injectProfile = (html, { name, photo = false } = {}) => {
  let out = html;

  if (validName(name)) {
    const safe = escapeHTML(name.trim());
    out = out
      .replace(/(<([a-z0-9]+)\b[^>]*\bdata-profile="name"[^>]*>)[^<]*(<\/\2>)/gi, `$1${safe}$3`)
      .replace(/(<title\b[^>]*\bdata-profile="title"[^>]*>)([^<]*)(<\/title>)/i, (_, open, text, close) =>
        open + text.replaceAll(MASK, safe) + close)
      .replace(/<meta\b[^>]*\bdata-profile="meta"[^>]*>/gi, (tag) =>
        tag.replace(/content="([^"]*)"/, (_, content) => `content="${content.replaceAll(MASK, safe)}"`));
  }

  if (photo) {
    const alt = validName(name) ? `${escapeHTML(name.trim())}의 프로필 사진` : "프로필 사진";
    out = out.replace(/<img\b[^>]*\bdata-profile="photo"[^>]*>/i, (tag) =>
      tag
        .replace(/src="[^"]*"/, `src="${PHOTO_PATH}"`)
        .replace(/alt="[^"]*"/, `alt="${alt}"`)
        .replace(/width="\d+"/, 'width="480"')
        .replace(/height="\d+"/, 'height="480"'));
  }
  return out;
};

/** base64 → JPEG 바이트 (JPEG 시그니처 FF D8 FF 확인) */
export const decodePhoto = (b64) => {
  const bytes = Buffer.from((b64 ?? "").replace(/\s+/g, ""), "base64");
  const isJpeg = bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  return isJpeg ? bytes : null;
};

const main = async () => {
  const name = process.env.PROFILE_NAME ?? "";
  const photoBytes = decodePhoto(process.env.PROFILE_PHOTO_B64);

  if (!validName(name) && !photoBytes) {
    console.log("profile: Secrets 없음 → 가린 상태로 배포");
    return;
  }
  if (photoBytes) await writeFile(PHOTO_PATH, photoBytes);

  const html = await readFile("index.html", "utf8");
  const result = injectProfile(html, { name, photo: Boolean(photoBytes) });
  await writeFile("index.html", result);
  // 값 자체는 로그에 남기지 않는다
  console.log(`profile: 이름 ${validName(name) ? "적용" : "없음"}, 사진 ${photoBytes ? "적용" : "없음"}`);
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
