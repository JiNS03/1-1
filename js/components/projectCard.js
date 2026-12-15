import { escapeHTML, safeUrl } from "../utils/html.js";
import { formatDate } from "../utils/format.js";

/** 프로젝트 하나 → 카드 HTML (템플릿 리터럴) */
export const projectCard = ({ name, description, language, stars, url, updatedAt, isCodyssey }) => `
  <article class="project-card card card--hover" data-lang="${escapeHTML(language)}">
    <div class="project-card__head">
      <div class="project-card__badges">
        <i class="fa-regular fa-folder-open" aria-hidden="true"></i>
        ${isCodyssey ? '<span class="badge">Codyssey</span>' : ""}
      </div>
      <span class="project-card__meta">
        <span><i class="fa-regular fa-star" aria-hidden="true"></i><span class="sr-only">스타</span> ${Number(stars) || 0}</span>
      </span>
    </div>
    <h3 class="project-card__title">${escapeHTML(name)}</h3>
    <p class="project-card__desc ${description ? "" : "empty"}">
      ${description ? escapeHTML(description) : "설명이 아직 없습니다."}
    </p>
    <div class="project-card__meta">
      <span><span class="lang-dot" aria-hidden="true"></span>${escapeHTML(language)}</span>
      <span><i class="fa-regular fa-clock" aria-hidden="true"></i><span class="sr-only">최근 업데이트</span> ${formatDate(updatedAt)}</span>
    </div>
    <a class="project-card__link" href="${escapeHTML(safeUrl(url))}" target="_blank" rel="noopener noreferrer">
      저장소 보기 <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
    </a>
  </article>`;
