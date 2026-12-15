import { escapeHTML } from "../utils/html.js";

/** 상태 화면 템플릿: 로딩 / 에러(+재시도) / 빈 상태 */
export const loadingView = (text = "프로젝트를 불러오는 중...") => `
  <div class="status status--loading" role="status">
    <div class="spinner" aria-hidden="true"></div>
    <p>${escapeHTML(text)}</p>
  </div>`;

export const errorView = ({ title = "프로젝트를 불러올 수 없습니다.", detail = "" } = {}) => `
  <div class="status status--error" role="alert">
    <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>
    <p>${escapeHTML(title)}</p>
    ${detail ? `<small>${escapeHTML(detail)}</small>` : ""}
    <button class="btn btn--primary" type="button" data-action="retry">
      <i class="fa-solid fa-rotate-right" aria-hidden="true"></i> 다시 시도
    </button>
  </div>`;

export const emptyView = (text = "표시할 프로젝트가 없습니다.") => `
  <div class="status status--empty">
    <i class="fa-regular fa-folder" aria-hidden="true"></i>
    <p>${escapeHTML(text)}</p>
  </div>`;
