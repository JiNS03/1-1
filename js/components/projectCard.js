import { escapeHTML, safeUrl } from "../utils/html.js";
import { formatDate } from "../utils/format.js";

const badges = ({ isCodyssey, isTeam }) =>
  [isTeam ? '<span class="badge badge--team">Team</span>' : "", isCodyssey ? '<span class="badge">Codyssey</span>' : ""].join("");

/** 배포 사이트 링크 (homepage가 http(s)일 때만) */
const siteLink = (homepage) => {
  const href = safeUrl(homepage);
  return href === "#"
    ? ""
    : `<a class="project-card__link" href="${escapeHTML(href)}" target="_blank" rel="noopener noreferrer">
         사이트 보기 <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
       </a>`;
};

/** 프로젝트 하나 → 카드 HTML (템플릿 리터럴) */
export const projectCard = (project) => {
  const { name, owner, isTeam, description, language, stars, url, homepage, updatedAt } = project;
  return `
  <article class="project-card card card--hover ${isTeam ? "project-card--team" : ""}" data-lang="${escapeHTML(language)}">
    <div class="project-card__head">
      <div class="project-card__badges">
        <i class="fa-regular ${isTeam ? "fa-handshake" : "fa-folder-open"}" aria-hidden="true"></i>
        ${badges(project)}
      </div>
      <span class="project-card__meta">
        <span><i class="fa-regular fa-star" aria-hidden="true"></i><span class="sr-only">스타</span> ${Number(stars) || 0}</span>
      </span>
    </div>
    <h3 class="project-card__title">
      ${isTeam ? `<span class="project-card__owner">${escapeHTML(owner)} /</span>` : ""}${escapeHTML(name)}
    </h3>
    <p class="project-card__desc ${description ? "" : "empty"}">
      ${description ? escapeHTML(description) : "설명이 아직 없습니다."}
    </p>
    <div class="project-card__meta">
      <span><span class="lang-dot" aria-hidden="true"></span>${escapeHTML(language)}</span>
      <span><i class="fa-regular fa-clock" aria-hidden="true"></i><span class="sr-only">최근 업데이트</span> ${formatDate(updatedAt)}</span>
    </div>
    <div class="project-card__links">
      <a class="project-card__link" href="${escapeHTML(safeUrl(url))}" target="_blank" rel="noopener noreferrer">
        저장소 보기 <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
      </a>
      ${siteLink(homepage)}
    </div>
  </article>`;
};
