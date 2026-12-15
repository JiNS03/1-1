/**
 * Codyssey Journey
 *   journey.data(단계) + projects.items(날짜·설명·링크) → buildJourney → 렌더
 *   단계 바로 가기 클릭은 navigation.js의 부드러운 스크롤이 이벤트 위임으로 처리한다.
 */
import { required } from "../core/dom.js";
import { watch } from "../core/store.js";
import { buildJourney } from "../domain/journey.js";
import { journeyView, journeyMessage } from "../components/journey.js";

export const initJourney = (store) => {
  const root = required("#journey");

  // 단계 데이터나 프로젝트 목록이 바뀔 때만 다시 그린다 (필터 클릭에는 반응하지 않음)
  watch(
    store,
    (s) => `${s.projects.status}|${s.journey.data ? "data" : "none"}|${s.projects.items.length}|${s.projects.savedAt}`,
    () => {
      const { projects, journey } = store.getState();
      if (projects.status === "idle" || projects.status === "loading") {
        root.innerHTML = journeyMessage("미션 기록을 불러오는 중...");
        return;
      }
      if (!journey.data) {
        root.innerHTML = journeyMessage("미션 기록을 불러오지 못했습니다.");
        return;
      }
      root.innerHTML = journeyView(buildJourney(journey.data, projects.items));
    }
  );
};
