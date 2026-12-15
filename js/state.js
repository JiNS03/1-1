/**
 * 앱 전체 상태의 초기 모양. 화면에 영향을 주는 값은 모두 여기 있다.
 * 각 기능(features/*)은 자기 조각(slice)만 바꾸고, 자기 조각이 바뀔 때만 다시 그린다.
 */
import { createStore } from "./core/store.js";
import { ALL } from "./domain/projects.js";

export const createAppStore = () =>
  createStore({
    // 테마: 사용자가 고른 값(user)인지 시스템 설정을 따르는지(system)
    theme: { mode: "light", source: "system" },

    // 모바일 메뉴 열림 여부
    ui: { menuOpen: false },

    // GitHub 프로젝트: idle → loading → success | empty | error
    projects: {
      status: "idle",
      items: [],
      filter: ALL,
      error: null, // GitHubError
      stale: false, // 실패해서 이전에 저장한 데이터를 보여 주는 중인지
      savedAt: null,
    },

    // Codyssey Journey 단계 데이터 (data/journey.json, 불러오지 못하면 null)
    journey: { data: null },

    // 문의 폼: idle → sending → success | error
    contact: {
      values: { name: "", email: "", message: "" },
      errors: { name: "", email: "", message: "" },
      touched: { name: false, email: false, message: false },
      status: "idle",
      sent: false, // 실제로 메일을 보냈는지 (endpoint가 있을 때만 true)
    },
  });
