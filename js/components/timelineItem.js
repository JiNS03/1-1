import { escapeHTML, safeUrl } from "../utils/html.js";
import { formatDate } from "../utils/format.js";
import { CURRENT_BADGE, TEAM_BADGE } from "./badges.js";

/** Codyssey 미션 하나 → 타임라인 항목 */
export const timelineItem = ({ name, summary, url, createdAt, isTeam, isCurrent }) => `
  <li class="timeline__item">
    <p class="timeline__date"><time datetime="${escapeHTML(createdAt)}">${formatDate(createdAt)}</time></p>
    <p class="timeline__name">
      <a href="${escapeHTML(safeUrl(url))}" target="_blank" rel="noopener noreferrer">${escapeHTML(name)}</a>
      ${isTeam ? TEAM_BADGE : ""}
      ${isCurrent ? CURRENT_BADGE : ""}
    </p>
    <p class="timeline__desc ${summary ? "" : "empty"}">${summary ? escapeHTML(summary) : "설명이 아직 없습니다."}</p>
  </li>`;

export const timelineMessage = (text) => `<li class="timeline__placeholder">${escapeHTML(text)}</li>`;
