import { escapeHTML, safeUrl } from "../utils/html.js";
import { formatDate } from "../utils/format.js";
import { CURRENT_BADGE, PRIVATE_BADGE, TEAM_BADGE, CODYSSEY_BADGE } from "./badges.js";

const badges = ({ isCurrent, isPrivate, isTeam, isCodyssey }) =>
  [
    isCurrent ? CURRENT_BADGE : "",
    isPrivate ? PRIVATE_BADGE : "",
    isTeam ? TEAM_BADGE : "",
    isCodyssey ? CODYSSEY_BADGE : "",
  ].join("");

const icon = ({ isPrivate, isTeam }) => {
  if (isTeam) return "fa-regular fa-handshake";
  if (isPrivate) return "fa-regular fa-folder-closed";
  return "fa-regular fa-folder-open";
};

/** 외부 링크 (http(s)일 때만) */
const externalLink = (href, label, iconClass) => {
  const url = safeUrl(href);
  if (url === "#") return "";
  return `<a class="project-card__link" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">
            ${label} <i class="${iconClass}" aria-hidden="true"></i>
          </a>`;
};

/** 메타 줄: 공개 저장소는 언어 · 최근 업데이트, 비공개는 언어 · 기간 · 역할 */
const meta = ({ isPrivate, language, updatedAt, period, role }) => {
  const lang = `<span><span class="lang-dot" aria-hidden="true"></span>${escapeHTML(language)}</span>`;
  if (isPrivate) {
    return `${lang}
      <span><i class="fa-regular fa-calendar" aria-hidden="true"></i><span class="sr-only">기간</span> ${escapeHTML(period)}</span>
      <span><i class="fa-regular fa-user" aria-hidden="true"></i><span class="sr-only">역할</span> ${escapeHTML(role)}</span>`;
  }
  return `${lang}
    <span><i class="fa-regular fa-clock" aria-hidden="true"></i><span class="sr-only">최근 업데이트</span> ${formatDate(updatedAt)}</span>`;
};

/** 프로젝트 하나 → 카드 HTML (템플릿 리터럴) */
export const projectCard = (project) => {
  const { name, owner, isTeam, isPrivate, isCurrent, description, language, stars, url, homepage, stack = [] } = project;
  const classes = [
    "project-card",
    "card",
    "card--hover",
    isTeam ? "project-card--team" : "",
    isPrivate ? "project-card--private" : "",
    isCurrent ? "project-card--current" : "",
  ];

  return `
  <article class="${classes.filter(Boolean).join(" ")}" data-lang="${escapeHTML(language)}">
    <div class="project-card__head">
      <div class="project-card__badges">
        <i class="${icon(project)}" aria-hidden="true"></i>
        ${badges(project)}
      </div>
      ${isPrivate ? "" : `<span class="project-card__meta">
        <span><i class="fa-regular fa-star" aria-hidden="true"></i><span class="sr-only">스타</span> ${Number(stars) || 0}</span>
      </span>`}
    </div>
    <h3 class="project-card__title">
      ${isTeam && owner ? `<span class="project-card__owner">${escapeHTML(owner)} /</span>` : ""}${escapeHTML(name)}
    </h3>
    <p class="project-card__desc ${description ? "" : "empty"}">
      ${description ? escapeHTML(description) : "설명이 아직 없습니다."}
    </p>
    ${stack.length ? `<ul class="chips chips--sm" aria-label="사용 기술">${stack.map((tech) => `<li>${escapeHTML(tech)}</li>`).join("")}</ul>` : ""}
    <div class="project-card__meta">${meta(project)}</div>
    <div class="project-card__links">
      ${isPrivate
        ? '<span class="project-card__private-note"><i class="fa-solid fa-lock" aria-hidden="true"></i> 비공개 저장소</span>'
        : externalLink(url, "저장소 보기", "fa-solid fa-arrow-right")}
      ${isCurrent
        ? '<span class="project-card__current-note"><i class="fa-solid fa-location-dot" aria-hidden="true"></i> 지금 보고 있는 사이트</span>'
        : externalLink(homepage, "사이트 보기", "fa-solid fa-arrow-up-right-from-square")}
    </div>
  </article>`;
};
