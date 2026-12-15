import { escapeHTML } from "../utils/html.js";

/** [{ language, count }] → 필터 버튼들 (선택된 버튼은 .active + aria-pressed) */
export const filterBar = (options, selected) =>
  options
    .map(({ language, count }) => {
      const active = language === selected;
      return `
        <button class="filter-btn ${active ? "active" : ""}" type="button"
                data-filter="${escapeHTML(language)}" aria-pressed="${active}">
          ${escapeHTML(language)}<span>${count}</span>
        </button>`;
    })
    .join("");
