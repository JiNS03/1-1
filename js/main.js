/* =========================================================
   설정값 (README에 명시한 기준값)
   ========================================================= */
const CONFIG = {
  githubUser: "JiNS03",
  hiddenRepos: ["test", "test_01", "HelloCodespace"], // 연습용 저장소는 숨김
  navScrollY: 60, // 이 값 이상 스크롤하면 네비게이션 배경 변경
  scrollTopY: 300, // 이 값 이상 스크롤하면 맨 위로 버튼 표시
  revealThreshold: 0.2, // Intersection Observer 임계값
  themeKey: "theme", // localStorage 키
  // Formspree 폼 주소. 비워 두면 실제 전송 없이 성공 메시지만 표시한다.
  formEndpoint: "",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/* =========================================================
   상태 (State)
   이벤트 → 상태 변경 → render 함수 호출 → 화면 업데이트
   ========================================================= */
const state = {
  theme: "light", // 'light' | 'dark'
  menuOpen: false,
  projects: {
    status: "idle", // 'idle' | 'loading' | 'success' | 'empty' | 'error'
    items: [],
    filter: "All",
    error: "",
  },
  form: {
    values: { name: "", email: "", message: "" },
    errors: { name: "", email: "", message: "" },
    touched: { name: false, email: false, message: false },
    status: "idle", // 'idle' | 'sending' | 'success' | 'error'
  },
};

/* =========================================================
   DOM 선택
   ========================================================= */
const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

const root = document.documentElement;
const header = $("#site-header");
const themeToggle = $("#theme-toggle");
const burger = $("#nav-burger");
const navMenu = $("#nav-menu");
const navLinks = $$(".nav__link");
const scrollTopBtn = $("#scroll-top");
const projectsView = $("#projects-view");
const filtersEl = $("#project-filters");
const form = $("#contact-form");
const formStatus = $("#form-status");
const submitBtn = $("#contact-submit");

// API 응답 같은 외부 문자열을 innerHTML에 넣기 전에 이스케이프 (XSS 방지)
const escapeHTML = (text = "") =>
  String(text).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[ch]);

/* =========================================================
   1. 다크 모드: 클릭 → state.theme → renderTheme()
   ========================================================= */
const readSavedTheme = () => {
  try {
    return localStorage.getItem(CONFIG.themeKey);
  } catch {
    return null;
  }
};

const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

const renderTheme = () => {
  const isDark = state.theme === "dark";
  root.setAttribute("data-theme", state.theme);
  themeToggle.innerHTML = `<i class="fa-solid ${isDark ? "fa-sun" : "fa-moon"}" aria-hidden="true"></i>`;
  themeToggle.setAttribute("aria-label", isDark ? "라이트 모드로 전환" : "다크 모드로 전환");
};

const setTheme = (theme, { save = false } = {}) => {
  state.theme = theme;
  if (save) {
    try {
      localStorage.setItem(CONFIG.themeKey, theme);
    } catch {
      /* 저장소를 못 쓰는 환경이면 이번 방문에만 적용 */
    }
  }
  renderTheme();
};

// 저장된 값이 있으면 그 값, 없으면 시스템 설정(prefers-color-scheme)을 따른다
setTheme(readSavedTheme() ?? (systemDark.matches ? "dark" : "light"));

themeToggle.addEventListener("click", () => {
  setTheme(state.theme === "dark" ? "light" : "dark", { save: true });
});

// 사용자가 직접 고른 적이 없을 때만 시스템 설정 변경을 따라간다
systemDark.addEventListener("change", (event) => {
  if (!readSavedTheme()) setTheme(event.matches ? "dark" : "light");
});

/* =========================================================
   2. 햄버거 메뉴: 클릭 → state.menuOpen → renderMenu()
   ========================================================= */
const renderMenu = () => {
  navMenu.classList.toggle("active", state.menuOpen);
  burger.classList.toggle("active", state.menuOpen);
  burger.setAttribute("aria-expanded", String(state.menuOpen));
  burger.setAttribute("aria-label", state.menuOpen ? "메뉴 닫기" : "메뉴 열기");
};

const setMenuOpen = (open) => {
  state.menuOpen = open;
  renderMenu();
};

burger.addEventListener("click", () => setMenuOpen(!state.menuOpen));

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && state.menuOpen) setMenuOpen(false);
});

/* =========================================================
   3. 부드러운 스크롤: 앵커 클릭 → 기본 이동 막고 scrollIntoView
   ========================================================= */
$$('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const id = link.getAttribute("href");
    const target = id.length > 1 ? $(id) : null;
    if (!target) return;

    event.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    history.replaceState(null, "", id);
    setMenuOpen(false);
  });
});

/* =========================================================
   4. 스크롤: 네비게이션 배경 변경(60px) + 맨 위로 버튼(300px)
   ========================================================= */
const onScroll = () => {
  const { scrollY } = window;
  header.classList.toggle("scrolled", scrollY >= CONFIG.navScrollY);
  scrollTopBtn.classList.toggle("show", scrollY >= CONFIG.scrollTopY);
};

window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

scrollTopBtn.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

/* =========================================================
   5. 스크롤 애니메이션 (Intersection Observer, threshold 0.2)
   ========================================================= */
const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      target.classList.add("visible");
      observer.unobserve(target); // 한 번 나타나면 관찰 종료
    });
  },
  { threshold: CONFIG.revealThreshold }
);

$$(".reveal").forEach((el) => revealObserver.observe(el));

// 현재 보고 있는 섹션의 메뉴를 강조
const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      navLinks.forEach((link) => {
        link.classList.toggle("current", link.getAttribute("href") === `#${target.id}`);
      });
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);

$$("main section[id]").forEach((section) => sectionObserver.observe(section));

/* =========================================================
   6. 타이핑 효과 (보너스)
   ========================================================= */
const typingEl = $("#typing-text");
const phrases = [
  "컴퓨터정보보안을 공부합니다",
  "Python과 웹으로 만들어 봅니다",
  "직접 만들면서 배웁니다",
];

const startTyping = () => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) return; // 움직임 줄이기 설정이면 첫 문장만 고정 표시

  let phraseIndex = 0;
  let charIndex = 0;
  let deleting = false;

  const tick = () => {
    const current = phrases[phraseIndex];
    charIndex += deleting ? -1 : 1;
    typingEl.textContent = current.slice(0, charIndex);

    let delay = deleting ? 45 : 110;
    if (!deleting && charIndex === current.length) {
      deleting = true;
      delay = 1800; // 문장이 완성되면 잠깐 멈춤
    } else if (deleting && charIndex === 0) {
      deleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      delay = 400;
    }
    setTimeout(tick, delay);
  };

  typingEl.textContent = "";
  setTimeout(tick, 600);
};

startTyping();

/* =========================================================
   7. Projects: GitHub API
   fetch → state.projects.status 변경 → renderProjects()
   ========================================================= */
const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("ko-KR", { year: "numeric", month: "short", day: "numeric" });

// GitHub 응답 객체에서 필요한 값만 구조분해 할당으로 꺼낸다
const toProject = ({
  name, description, language, stargazers_count: stars, html_url: url, pushed_at: updatedAt, created_at: createdAt,
}) => ({
  name,
  description,
  language: language ?? "기타",
  stars,
  url,
  updatedAt,
  createdAt,
  isCodyssey: /codyssey/i.test(description ?? ""),
});

// 설명이 있는 저장소를 앞으로, 그다음 최근 업데이트 순
const byQuality = (a, b) =>
  Number(Boolean(b.description)) - Number(Boolean(a.description)) ||
  new Date(b.updatedAt) - new Date(a.updatedAt);

const projectCard = ({ name, description, language, stars, url, updatedAt, isCodyssey }) => `
  <article class="project-card" data-lang="${escapeHTML(language)}">
    <div class="project-card__head">
      <div class="project-card__badges">
        <i class="fa-regular fa-folder-open" aria-hidden="true"></i>
        ${isCodyssey ? '<span class="badge">Codyssey</span>' : ""}
      </div>
      <span class="project-card__meta"><span><i class="fa-regular fa-star" aria-hidden="true"></i> ${stars}</span></span>
    </div>
    <h3 class="project-card__title">${escapeHTML(name)}</h3>
    <p class="project-card__desc ${description ? "" : "empty"}">
      ${description ? escapeHTML(description) : "설명이 아직 없습니다."}
    </p>
    <div class="project-card__meta">
      <span><span class="lang-dot" data-lang="${escapeHTML(language)}"></span>${escapeHTML(language)}</span>
      <span><i class="fa-regular fa-clock" aria-hidden="true"></i> ${formatDate(updatedAt)}</span>
    </div>
    <a class="project-card__link" href="${escapeHTML(url)}" target="_blank" rel="noopener">
      저장소 보기 <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
    </a>
  </article>`;

const renderFilters = () => {
  const { status, items, filter } = state.projects;
  if (status !== "success") {
    filtersEl.innerHTML = "";
    return;
  }

  // 언어별 개수 세기
  const counts = items.reduce((acc, { language }) => {
    acc[language] = (acc[language] ?? 0) + 1;
    return acc;
  }, {});
  const languages = ["All", ...Object.keys(counts).sort()];

  filtersEl.innerHTML = languages
    .map((lang) => {
      const count = lang === "All" ? items.length : counts[lang];
      const active = lang === filter;
      return `<button class="filter-btn ${active ? "active" : ""}" type="button"
                data-filter="${escapeHTML(lang)}" aria-pressed="${active}">
                ${escapeHTML(lang)}<span>${count}</span>
              </button>`;
    })
    .join("");
};

/* ---- GitHub 통계: 같은 state.projects에서 계산 ---- */
const countUp = (el, target) => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion || target === 0) {
    el.textContent = target;
    return;
  }
  const start = performance.now();
  const duration = 1200;
  const step = (now) => {
    const t = Math.min((now - start) / duration, 1);
    const eased = 1 - (1 - t) ** 3; // easeOutCubic
    el.textContent = Math.round(target * eased);
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};

const daysAgo = (iso) => {
  const days = Math.floor((Date.now() - new Date(iso)) / 86400000);
  return days <= 0 ? "오늘" : `${days}일 전`;
};

let renderedStatsFor = null; // 같은 데이터면 숫자 애니메이션을 다시 돌리지 않음

const renderStats = () => {
  const { status, items } = state.projects;
  if (status === "success" && renderedStatsFor === items) return;
  renderedStatsFor = status === "success" ? items : null;
  const statEls = Object.fromEntries($$("[data-stat]").map((el) => [el.dataset.stat, el]));
  const terminalRepos = $("#terminal-repos");

  if (status !== "success") {
    const text = status === "loading" ? "…" : "-";
    Object.values(statEls).forEach((el) => {
      el.textContent = text;
    });
    terminalRepos.textContent = status === "loading" ? "loading..." : "unavailable";
    return;
  }

  const languages = new Set(items.map(({ language }) => language).filter((lang) => lang !== "기타"));
  const missions = items.filter(({ isCodyssey }) => isCodyssey).length;
  const latest = items.reduce((a, b) => (new Date(a.updatedAt) > new Date(b.updatedAt) ? a : b));

  countUp(statEls.repos, items.length);
  countUp(statEls.languages, languages.size);
  countUp(statEls.missions, missions);
  statEls.recent.textContent = daysAgo(latest.updatedAt);
  terminalRepos.textContent = items.length;
};

/* ---- Codyssey 타임라인: 설명에 'Codyssey'가 있는 저장소를 만든 날짜순으로 ---- */
const timelineEl = $("#timeline");

const renderTimeline = () => {
  const { status, items } = state.projects;
  if (status === "loading") {
    timelineEl.innerHTML = '<li class="timeline__placeholder">미션 기록을 불러오는 중...</li>';
    return;
  }

  const missions = items
    .filter(({ isCodyssey }) => isCodyssey)
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

  if (status !== "success" || missions.length === 0) {
    timelineEl.innerHTML = '<li class="timeline__placeholder">표시할 미션 기록이 없습니다.</li>';
    return;
  }

  timelineEl.innerHTML = missions
    .map(({ name, description, url, createdAt }) => {
      // "Codyssey E1-3: 설명" → "설명" 부분만
      const [, summary = description] = description.split(/:\s|\s-\s/);
      return `
        <li class="timeline__item">
          <p class="timeline__date">${formatDate(createdAt)}</p>
          <p class="timeline__name"><a href="${escapeHTML(url)}" target="_blank" rel="noopener">${escapeHTML(name)}</a></p>
          <p class="timeline__desc">${escapeHTML(summary)}</p>
        </li>`;
    })
    .join("");
};

const renderProjects = () => {
  const { status, items, filter, error } = state.projects;
  projectsView.setAttribute("aria-busy", String(status === "loading"));
  renderFilters();
  renderStats();
  renderTimeline();

  if (status === "loading") {
    projectsView.innerHTML = `
      <div class="state state--loading">
        <div class="spinner" aria-hidden="true"></div>
        <p>프로젝트를 불러오는 중...</p>
      </div>`;
    return;
  }

  if (status === "error") {
    projectsView.innerHTML = `
      <div class="state state--error">
        <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>
        <p>프로젝트를 불러올 수 없습니다.</p>
        <small>${escapeHTML(error)}</small>
        <button class="btn btn--primary" type="button" id="retry-btn">
          <i class="fa-solid fa-rotate-right" aria-hidden="true"></i> 다시 시도
        </button>
      </div>`;
    $("#retry-btn").addEventListener("click", loadProjects);
    return;
  }

  // filter: 선택한 언어의 프로젝트만
  const visible = filter === "All" ? items : items.filter(({ language }) => language === filter);

  if (status === "empty" || visible.length === 0) {
    projectsView.innerHTML = `
      <div class="state state--empty">
        <i class="fa-regular fa-folder" aria-hidden="true"></i>
        <p>표시할 프로젝트가 없습니다.</p>
      </div>`;
    return;
  }

  // map: 데이터 배열 → 카드 HTML 배열
  projectsView.innerHTML = visible.map(projectCard).join("");
};

const setProjects = (patch) => {
  state.projects = { ...state.projects, ...patch };
  renderProjects();
};

async function loadProjects() {
  setProjects({ status: "loading", error: "" });

  try {
    const url = `https://api.github.com/users/${CONFIG.githubUser}/repos?per_page=100&sort=pushed`;
    const response = await fetch(url, { headers: { Accept: "application/vnd.github+json" } });

    if (!response.ok) {
      const remaining = response.headers.get("x-ratelimit-remaining");
      if (response.status === 403 || response.status === 429 || remaining === "0") {
        const reset = Number(response.headers.get("x-ratelimit-reset")) * 1000;
        const when = reset ? new Date(reset).toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" }) : "잠시 후";
        throw new Error(`GitHub API 요청 한도를 넘었습니다. ${when}에 다시 시도해 주세요.`);
      }
      throw new Error(`서버 응답 오류 (HTTP ${response.status})`);
    }

    const repos = await response.json();
    const items = repos
      .filter(({ fork, name }) => !fork && !CONFIG.hiddenRepos.includes(name))
      .map(toProject)
      .sort(byQuality);

    setProjects({ status: items.length ? "success" : "empty", items, filter: "All" });
  } catch (err) {
    const message = err instanceof TypeError ? "네트워크 연결을 확인해 주세요." : err.message;
    setProjects({ status: "error", error: message });
  }
}

// 필터 버튼: 이벤트 위임 → state.projects.filter → renderProjects()
filtersEl.addEventListener("click", (event) => {
  const button = event.target.closest(".filter-btn");
  if (!button) return;
  setProjects({ filter: button.dataset.filter });
});

loadProjects();

/* =========================================================
   8. Contact 폼: 입력 → 유효성 상태 → 에러 메시지 표시/숨김
   ========================================================= */
const validators = {
  name: (value) => (value.trim() ? "" : "이름을 입력해 주세요."),
  email: (value) => {
    if (!value.trim()) return "이메일을 입력해 주세요.";
    return EMAIL_PATTERN.test(value.trim()) ? "" : "올바른 이메일 형식이 아닙니다. (예: you@example.com)";
  },
  message: (value) => {
    if (!value.trim()) return "메시지를 입력해 주세요.";
    return value.trim().length >= 10 ? "" : "메시지는 10자 이상 입력해 주세요.";
  },
};

const fieldNames = Object.keys(validators);

const renderField = (name) => {
  const { errors, touched } = state.form;
  const field = form.elements[name].closest(".field");
  const showError = touched[name] && errors[name];

  field.classList.toggle("invalid", Boolean(showError));
  field.classList.toggle("valid", touched[name] && !errors[name]);
  form.elements[name].setAttribute("aria-invalid", String(Boolean(showError)));
  $(`#${name}-error`).textContent = showError ? errors[name] : "";
};

const renderFormStatus = () => {
  const { status } = state.form;
  const messages = {
    idle: "",
    sending: "보내는 중...",
    success: CONFIG.formEndpoint
      ? "메시지가 전송되었습니다. 감사합니다!"
      : "입력이 확인되었습니다! (메일 전송 기능은 준비 중입니다)",
    error: "전송에 실패했습니다. 잠시 후 다시 시도해 주세요.",
  };
  formStatus.textContent = messages[status];
  formStatus.classList.toggle("success", status === "success");
  formStatus.classList.toggle("error", status === "error");
  submitBtn.disabled = status === "sending";
};

const validateField = (name) => {
  state.form.errors[name] = validators[name](state.form.values[name]);
  renderField(name);
  return !state.form.errors[name];
};

fieldNames.forEach((name) => {
  const input = form.elements[name];

  // input: 값이 바뀔 때마다 상태 갱신, 이미 건드린 필드는 바로 다시 검사
  input.addEventListener("input", ({ target }) => {
    state.form.values[name] = target.value;
    if (state.form.status !== "idle") {
      state.form.status = "idle";
      renderFormStatus();
    }
    if (state.form.touched[name]) validateField(name);
  });

  // blur: 필드를 떠나면 그때부터 에러 표시
  input.addEventListener("blur", () => {
    state.form.touched[name] = true;
    validateField(name);
  });
});

const sendMessage = async (values) => {
  if (!CONFIG.formEndpoint) return; // 전송 주소가 없으면 화면 확인용으로 바로 성공 처리

  const response = await fetch(CONFIG.formEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(values),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
};

form.addEventListener("submit", async (event) => {
  event.preventDefault(); // 페이지 새로고침(기본 제출) 막기

  fieldNames.forEach((name) => {
    state.form.touched[name] = true;
  });
  const results = fieldNames.map(validateField);

  if (results.includes(false)) {
    const firstInvalid = fieldNames.find((name) => state.form.errors[name]);
    form.elements[firstInvalid].focus();
    return;
  }

  state.form.status = "sending";
  renderFormStatus();

  try {
    await sendMessage(state.form.values);
    state.form.status = "success";
    form.reset();
    fieldNames.forEach((name) => {
      state.form.values[name] = "";
      state.form.touched[name] = false;
      state.form.errors[name] = "";
      renderField(name);
    });
  } catch {
    state.form.status = "error";
  }
  renderFormStatus();
});

/* =========================================================
   9. Footer 연도
   ========================================================= */
$("#year").textContent = new Date().getFullYear();
