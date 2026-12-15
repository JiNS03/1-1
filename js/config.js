/**
 * 앱 설정값. README에 적은 기준값은 모두 여기서만 바꾼다.
 */
export const CONFIG = Object.freeze({
  github: Object.freeze({
    user: "JiNS03",
    hiddenRepos: Object.freeze(["test", "test_01", "HelloCodespace", "CERTY_WebGL"]), // 연습 · 테스트용 저장소
    // 다른 계정에 있는 참여 프로젝트 ("소유자/저장소"). 목록 맨 앞에 고정되고 Team 배지가 붙는다.
    extraRepos: Object.freeze(["2dion/CareBridge"]),
    // 지금 보고 있는 이 포트폴리오의 저장소 → "This site" 배지
    currentRepo: "1-1",
    // 비공개 저장소 소개 (토큰 없이 직접 작성한 데이터). 같은 사이트의 파일이라 API 한도와 무관하다.
    privateProjectsUrl: "data/private-projects.json",
    // Codyssey 단계 · 미션 목록. 여기 적힌 저장소가 Codyssey 작업물이 된다 (설명에 "Codyssey"가 있는 저장소도 포함).
    journeyUrl: "data/journey.json",
    timeoutMs: 8000, // 응답이 이보다 늦으면 실패로 처리
    cacheTtlMs: 10 * 60 * 1000, // 같은 탭에서 10분 동안은 다시 호출하지 않음 (시간당 60회 제한 대비)
  }),
  scroll: Object.freeze({
    navY: 60, // 이 값 이상 스크롤 → 네비게이션 배경 변경
    topButtonY: 300, // 이 값 이상 스크롤 → 맨 위로 버튼 표시
    revealThreshold: 0.2, // Intersection Observer 임계값
  }),
  theme: Object.freeze({
    storageKey: "theme",
    // false: 처음 방문하면 항상 라이트 모드. true로 바꾸면 시스템 설정(prefers-color-scheme)을 따른다.
    followSystem: false,
  }),
  contact: Object.freeze({
    // Google Apps Script 웹 앱 주소 (server/contact-mail.gs를 배포한 /exec 주소, 공개용이라 비밀값 아님)
    // 비우면 실제 전송 없이 검증만 한다.
    endpoint: "https://script.google.com/macros/s/AKfycbyJvjdX7YdC8v_6SMkgqpzSEcp1YSk-UdvBSt3iC-4afQq0OPjd5UueHHtuK3RTPBY5/exec",
    timeoutMs: 10000,
    messageMinLength: 10,
  }),
  typing: Object.freeze({
    phrases: Object.freeze([
      "컴퓨터정보보안을 공부합니다",
      "Python과 웹으로 만들어 봅니다",
      "직접 만들면서 배웁니다",
    ]),
    typeDelay: 110,
    deleteDelay: 45,
    holdDelay: 1800,
  }),
});
