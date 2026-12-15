import { escapeHTML, safeUrl } from "../utils/html.js";
import { formatDate } from "../utils/format.js";
import { CURRENT_BADGE, TEAM_BADGE } from "./badges.js";
import { monthSpan } from "../domain/journey.js";

/** "2026-07-02" → "2026.07" */
const yearMonth = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}`;
};

const range = (start, end) => {
  if (!start) return "";
  const a = yearMonth(start);
  const b = yearMonth(end);
  return a === b ? a : `${a} – ${b}`;
};

const phaseId = (key) => `journey-${key.toLowerCase()}`;

/** 상단 요약 숫자 */
const summaryStats = ({ missions, phases, start, end, awards }) => {
  const stats = [
    { value: missions, label: "미션" },
    { value: phases, label: "단계" },
    { value: monthSpan(start, end), label: "개월" },
    { value: awards, label: "수상", icon: "fa-trophy" },
  ];
  return stats
    .map(
      ({ value, label, icon }) => `
      <div class="journey-stat">
        <span class="journey-stat__value">${icon ? `<i class="fa-solid ${icon}" aria-hidden="true"></i>` : ""}${value}</span>
        <span class="journey-stat__label">${label}</span>
      </div>`
    )
    .join("");
};

/** 단계 진행 바 (클릭하면 해당 단계로 이동) */
const stepper = (phases) => `
  <ol class="journey-steps" aria-label="단계 바로 가기">
    ${phases
      .map(
        ({ key, title, missions, award }) => `
      <li class="journey-step" data-phase="${escapeHTML(key)}">
        <a href="#${phaseId(key)}" class="journey-step__link">
          <span class="journey-step__dot">${award ? '<i class="fa-solid fa-trophy" aria-hidden="true"></i>' : escapeHTML(key)}</span>
          <span class="journey-step__title">${escapeHTML(title)}</span>
          <span class="journey-step__count">${missions.length}개</span>
        </a>
      </li>`
      )
      .join("")}
  </ol>`;

const tagList = (tags) =>
  tags.length ? `<ul class="chips chips--sm mission__tags">${tags.map((t) => `<li>${escapeHTML(t)}</li>`).join("")}</ul>` : "";

const missionLinks = ({ url, homepage, isCurrent }) => {
  const links = [];
  const repo = safeUrl(url);
  if (repo !== "#") links.push(`<a href="${escapeHTML(repo)}" target="_blank" rel="noopener noreferrer"><i class="fa-brands fa-github" aria-hidden="true"></i> 저장소</a>`);
  const site = safeUrl(homepage);
  if (site !== "#" && !isCurrent) links.push(`<a href="${escapeHTML(site)}" target="_blank" rel="noopener noreferrer"><i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i> 사이트</a>`);
  return links.length ? `<div class="mission__links">${links.join("")}</div>` : "";
};

/** 미션 카드 하나 */
const missionCard = (mission) => {
  const { name, summary, createdAt, tags, found, isTeam, isCurrent } = mission;
  return `
    <li class="mission ${found ? "" : "mission--missing"}">
      <div class="mission__top">
        <h4 class="mission__name">${escapeHTML(name)}</h4>
        ${createdAt ? `<time class="mission__date" datetime="${escapeHTML(createdAt)}">${formatDate(createdAt)}</time>` : ""}
      </div>
      ${isTeam || isCurrent ? `<p class="mission__badges">${isTeam ? TEAM_BADGE : ""}${isCurrent ? CURRENT_BADGE : ""}</p>` : ""}
      <p class="mission__summary ${summary ? "" : "empty"}">${summary ? escapeHTML(summary) : "설명이 아직 없습니다."}</p>
      ${tagList(tags)}
      ${missionLinks(mission)}
    </li>`;
};

/** 단계 하나 */
const phaseBlock = ({ key, title, summary, icon, award, missions, start, end }, index) => `
  <section class="journey-phase ${award ? "journey-phase--award" : ""}" id="${phaseId(key)}" data-phase="${escapeHTML(key)}"
           aria-labelledby="${phaseId(key)}-title">
    <div class="journey-phase__marker" aria-hidden="true">
      <span class="journey-phase__icon"><i class="fa-solid ${escapeHTML(icon)}"></i></span>
    </div>
    <div class="journey-phase__body">
      <header class="journey-phase__head">
        <p class="journey-phase__eyebrow">STEP ${String(index + 1).padStart(2, "0")} · ${escapeHTML(key)}${start ? ` · ${range(start, end)}` : ""}</p>
        <h3 class="journey-phase__title" id="${phaseId(key)}-title">${escapeHTML(title)}</h3>
        ${award ? `<p class="journey-award"><i class="fa-solid fa-trophy" aria-hidden="true"></i> ${escapeHTML(award)}</p>` : ""}
        <p class="journey-phase__summary">${escapeHTML(summary)}</p>
      </header>
      <ul class="missions ${missions.length === 1 ? "missions--single" : ""}">
        ${missions.map(missionCard).join("")}
      </ul>
    </div>
  </section>`;

/** Journey 전체 */
export const journeyView = (journey) => `
  <header class="journey__header">
    <div>
      <h3 class="journey__title"><i class="fa-solid fa-route" aria-hidden="true"></i> ${escapeHTML(journey.title)}</h3>
      <p class="journey__subtitle">${escapeHTML(journey.subtitle)}${journey.summary.start ? ` · ${range(journey.summary.start, journey.summary.end)}` : ""}</p>
    </div>
    <div class="journey__stats">${summaryStats(journey.summary)}</div>
  </header>
  ${stepper(journey.phases)}
  <div class="journey__phases">
    ${journey.phases.map(phaseBlock).join("")}
  </div>`;

export const journeyMessage = (text) => `<p class="journey__message">${escapeHTML(text)}</p>`;
