/* 반창회 프로토타입 SPA — 해시 라우팅 + localStorage 상태 (더미 데이터) */
(function () {
  const KEY = "banchang_proto_v1";
  const $app = document.getElementById("app");

  /* ---------- 상태 ---------- */
  const defaultState = () => ({
    user: null,                    // {name, nick}
    schoolId: null,
    entryYear: null,
    grade: null,
    classNo: null,
    membership: { status: "none", approvals: 0, need: 2 }, // none|pending|member|founder
    reviewed: false,
    invited: 2,
  });

  let S = load() || defaultState();

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; }
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(S)); }

  /* 화면 프리셋 (?state=...) — 스크린샷·데모 진입용 */
  const PRESETS = {
    fresh:   () => defaultState(),
    onboard: () => ({ ...defaultState(), user: { name: MY.name, nick: MY.nick } }),
    picked:  () => ({ ...PRESETS.onboard(), schoolId: 1, entryYear: 2002 }),
    apply:   () => ({ ...PRESETS.picked(), grade: 6, classNo: 2 }),
    waiting: () => ({ ...PRESETS.apply(), membership: { status: "pending", approvals: 1, need: 2 } }),
    create:  () => ({ ...PRESETS.picked(), grade: 6, classNo: 7 }),
    member:  () => ({ ...PRESETS.apply(), membership: { status: "member", approvals: 2, need: 2 } }),
    founder: () => ({ ...PRESETS.create(), membership: { status: "founder", approvals: 0, need: 2 } }),
  };
  const qs = new URLSearchParams(location.search);
  if (qs.get("state") && PRESETS[qs.get("state")]) {
    S = PRESETS[qs.get("state")]();
    save();
  }

  /* UI 휘발 상태 (라우트 이동 시 유지 불필요) */
  const ui = {
    query: "", region: "전체", kinds: new Set(), closedOn: true,
    yearMode: "entry", birth: "", signupCodeSent: false,
    gradeTab: 6,
  };

  /* ---------- 유틸 ---------- */
  const school = () => SCHOOLS.find((s) => s.id === S.schoolId) || SCHOOLS[0];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function toast(msg) {
    const wrap = document.getElementById("toastWrap");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  function modal(title, msg) {
    const dim = document.createElement("div");
    dim.className = "modal-dim";
    dim.innerHTML = `<div class="modal"><h3>${esc(title)}</h3><p>${esc(msg)}</p>
      <button class="btn btn-green" data-close>확인</button></div>`;
    dim.addEventListener("click", (e) => {
      if (e.target === dim || e.target.closest("[data-close]")) dim.remove();
    });
    document.body.appendChild(dim);
  }

  const ICONS = {
    back: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M12 11v5"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-6h6v6"/></svg>',
    find: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>',
    tag: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 9h16"/><path d="M9 14h6"/></svg>',
    person: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-8 8H4l2.4-2.9A8 8 0 1 1 21 12z"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5s-7.5-4.6-9.3-9A5.2 5.2 0 0 1 12 6.7a5.2 5.2 0 0 1 9.3 4.8c-1.8 4.4-9.3 9-9.3 9z"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5 9.5 18 20 6.5"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round"><path d="M12 17v5M7 4h10l-1.5 7.5L18 14H6l2.5-2.5z"/></svg>',
  };

  /* ---------- 공통 부품 ---------- */
  function obTop(step, backHash) {
    const dots = [1, 2, 3, 4, 5].map((i) => `<span class="${i <= step ? "on" : ""}"></span>`).join("");
    return `<div class="ob-top">
      <button class="back-btn" data-go="${backHash}">${ICONS.back}</button>
      <div class="ob-dots">${dots}</div>
    </div>`;
  }

  function tabbar(active) {
    const notifCount = S.reviewed ? 0 : 1;
    const t = (id, hash, label, icon, badge) => `
      <button class="tab ${active === id ? "on" : ""}" data-go="${hash}">
        ${icon}${badge ? `<span class="tab-badge">${badge}</span>` : ""}<span>${label}</span>
      </button>`;
    return `<nav class="tabbar">
      ${t("home", "#/home", "내 교실", ICONS.home)}
      ${t("invite", "#/invite", "동창 찾기", ICONS.find)}
      ${t("notif", "#/notif", "알림", ICONS.bell, notifCount)}
      ${t("profile", "#/profile", "내 명찰", ICONS.tag)}
    </nav>`;
  }

  function classHeader(sub) {
    const isFounder = S.membership.status === "founder";
    const memberCount = isFounder ? 1 : CLASSMATES.length + 1;
    const badge = isFounder
      ? `<span class="badge badge-hl">예비 반</span>`
      : `<span class="badge badge-hl">인증된 반</span>`;
    return `
      <header class="class-header">
        <div class="ch-top">
          <div>
            <span class="ch-plate">${S.grade}-${S.classNo}</span>
            <h2 class="ch-title">${esc(school().name)} ${S.grade}학년 ${S.classNo}반</h2>
            <div class="ch-meta"><span>${S.entryYear}년 입학</span><span>·</span><span>멤버 ${memberCount}</span>${badge}</div>
          </div>
          <button class="ch-invite" data-go="#/invite">+ 초대</button>
        </div>
      </header>
      <div class="subtabs">
        <button class="subtab ${sub === "feed" ? "on" : ""}" data-go="#/home">피드</button>
        <button class="subtab ${sub === "roster" ? "on" : ""}" data-go="#/roster">출석부</button>
      </div>`;
  }

  /* ---------- 화면들 ---------- */
  function vSplash() {
    return `<section class="screen splash">
      <div><span class="plate"><span class="plate-num">6-2</span></span></div>
      <h1 class="splash-word">반창회</h1>
      <p class="splash-tag">몇 학년 몇 반까지 찾아가는<br/>동창 커뮤니티</p>
      <div class="splash-cards">
        <div class="card"><span class="sc-num">1</span><p><b>우리 학교·우리 반</b>을 찾아가세요</p></div>
        <div class="card"><span class="sc-num">2</span><p>같은 반 동창이 <b>서로 알아보면 입장</b></p></div>
        <div class="card"><span class="sc-num">3</span><p>실명은 <b>반 안에서만</b> 보여요</p></div>
      </div>
      <button class="btn btn-green" data-go="#/signup">우리 반 찾으러 가기</button>
      <div class="splash-login"><button class="link-btn" data-act="login">이미 계정이 있어요</button></div>
    </section>`;
  }

  function vSignup() {
    const sent = ui.signupCodeSent;
    return `<section class="screen">
      ${obTop(1, "#/")}
      <h2 class="h-title">휴대폰으로<br/>본인 확인부터 할게요</h2>
      <p class="h-sub">동창을 사칭할 수 없도록, 반창회는 전원 실명 기반이에요.</p>
      <div class="notice">${ICONS.info}<span><b>실명은 우리 반 안에서만</b> 보여요. 반 밖에서는 닉네임으로만 표시됩니다.</span></div>
      <div style="height:18px"></div>
      <div class="field"><label>휴대폰 번호</label>
        <input class="input" id="phone" inputmode="tel" value="010-4132-7789" />
      </div>
      ${sent ? `
        <div class="field"><label>인증번호</label>
          <input class="input" id="code" inputmode="numeric" value="482913" />
        </div>
        <div class="field"><label>이름 (본인인증에서 확인됨)</label>
          <input class="input" value="김서연" readonly style="background:var(--paper-2)" />
        </div>
        <div class="field"><label>닉네임 (반 밖에서 보이는 이름)</label>
          <input class="input" id="nick" value="서연" />
        </div>
        <div class="spacer"></div>
        <button class="btn btn-navy" data-act="signup-done">가입하고 우리 반 찾기</button>
      ` : `
        <button class="btn btn-navy" data-act="send-code">인증번호 받기</button>
        <div class="spacer"></div>
        <p class="tiny" style="text-align:center">프로토타입: 실제 문자 발송 없이 진행됩니다.</p>
      `}
    </section>`;
  }

  function vSchool() {
    const q = ui.query.trim();
    let list = SCHOOLS.filter((s) => !q || s.name.includes(q));
    if (ui.region !== "전체") {
      list = ui.region === "그 외"
        ? list.filter((s) => !["서울", "경기", "부산", "강원"].includes(s.region))
        : list.filter((s) => s.region === ui.region);
    }
    if (ui.kinds.size) list = list.filter((s) => ui.kinds.has(s.kind));
    if (!ui.closedOn) list = list.filter((s) => !s.closed);

    const rows = list.map((s) => `
      <button class="school-item" data-act="pick-school" data-id="${s.id}">
        <span class="si-kind k${s.kind}">${s.kind}</span>
        <span class="si-main">
          <span class="si-name">${esc(s.name)}
            ${s.closed ? `<span class="si-closed">${s.closed} 폐교</span>` : ""}
            ${s.rooms ? `<span class="badge badge-hl">모임 ${s.rooms}개</span>` : ""}
          </span>
          <span class="si-addr">${esc(s.addr)}</span>
        </span>
      </button>`).join("");

    return `<section class="screen">
      ${obTop(2, "#/signup")}
      <h2 class="h-title">어느 학교에<br/>다녔어요?</h2>
      <p class="h-sub">초·중·고 어디든 좋아요. 나중에 더 추가할 수 있어요.</p>
      <div class="search-bar">${ICONS.search}<input id="schoolQ" placeholder="학교 이름을 검색해 보세요" value="${esc(ui.query)}" /></div>
      <div class="chips">
        ${REGIONS.map((r) => `<button class="chip ${ui.region === r ? "on" : ""}" data-act="region" data-v="${r}">${r}</button>`).join("")}
      </div>
      <div class="chips">
        ${[["초", "초등학교"], ["중", "중학교"], ["고", "고등학교"]].map(([k, label]) => `<button class="chip ${ui.kinds.has(k) ? "on" : ""}" data-act="kind" data-v="${k}">${label}</button>`).join("")}
      </div>
      <div class="toggle-row"><span>폐교·통폐합된 학교도 보기</span>
        <button class="switch ${ui.closedOn ? "on" : ""}" data-act="closed-toggle" aria-label="폐교 포함"></button>
      </div>
      <p class="result-count">${list.length}개 학교</p>
      <div class="school-list">${rows || `<p class="muted" style="padding:20px 4px">검색 결과가 없어요. 폐교된 학교라면 직접 등록을 신청할 수 있어요.</p>`}</div>
    </section>`;
  }

  function vYear() {
    const isEntry = ui.yearMode === "entry";
    const years = [];
    for (let y = 1994; y <= 2009; y++) years.push(y);
    const selected = S.entryYear ? (isEntry ? S.entryYear : S.entryYear + 6) : null;
    const cells = years.map((y) => `
      <button class="year-cell ${selected === y ? "on" : ""}" data-act="pick-year" data-v="${y}">${y}</button>`).join("");
    const confirm = S.entryYear
      ? `<div class="confirm-line">${S.entryYear}년 ${esc(school().name)} 입학 → ${S.entryYear + 6}년 2월 졸업, 맞나요?</div>`
      : "";
    return `<section class="screen">
      ${obTop(3, "#/school")}
      <h2 class="h-title">몇 년도에<br/>${isEntry ? "입학" : "졸업"}했어요?</h2>
      <p class="h-sub">${esc(school().name)} 기준이에요. 기억이 흐릿해도 괜찮아요.</p>
      <div class="seg">
        <button class="${isEntry ? "on" : ""}" data-act="year-mode" data-v="entry">입학연도</button>
        <button class="${!isEntry ? "on" : ""}" data-act="year-mode" data-v="grad">졸업연도</button>
      </div>
      <div class="year-grid">${cells}</div>
      <div class="calc-box">
        <span>기억이 안 나면 —</span>
        <input id="birth" inputmode="numeric" placeholder="1995" value="${esc(ui.birth)}" />
        <button class="btn btn-soft btn-sm" data-act="calc-year">출생연도로 계산</button>
      </div>
      ${confirm}
      <div class="spacer"></div>
      <button class="btn btn-green" data-act="year-next" ${S.entryYear ? "" : "disabled"}>다음 — 우리 반 찾기</button>
    </section>`;
  }

  function vClass() {
    const g = ui.gradeTab;
    const statusMap = CLASS_STATUS[g] || {};
    const cards = [];
    for (let n = 1; n <= 12; n++) {
      const st = statusMap[n];
      const isSel = S.grade === g && S.classNo === n;
      if (st) {
        cards.push(`<button class="class-card ${isSel ? "sel" : ""}" data-act="pick-class" data-g="${g}" data-n="${n}">
          <span class="cc-plate">${g}-${n}</span>
          <span class="cc-stat"><b>${st.members}명</b> 출석<br/>${st.activity}</span>
        </button>`);
      } else {
        cards.push(`<button class="class-card empty ${isSel ? "sel" : ""}" data-act="pick-class" data-g="${g}" data-n="${n}">
          <span class="cc-plate">${g}-${n}</span>
          <span class="cc-stat">아직<br/>비어 있음</span>
        </button>`);
      }
    }
    const sel = S.classNo && S.grade === g ? (statusMap[S.classNo] || null) : null;
    const hasSel = S.classNo != null && S.grade === g;
    const cta = !hasSel
      ? `<button class="btn btn-green" disabled>반을 선택해 주세요</button>`
      : sel
        ? `<button class="btn btn-green" data-go="#/apply">${g}-${S.classNo} 출석 신청하기</button>`
        : `<button class="btn btn-green" data-go="#/create">${g}-${S.classNo} 첫 번째로 출석하기</button>`;
    return `<section class="screen">
      ${obTop(4, "#/year")}
      <h2 class="h-title">몇 반이었어요?</h2>
      <p class="h-sub">${esc(school().name)} · ${S.entryYear}년 입학 기준. 사람이 있는 반은 문패가 진해요.</p>
      <div class="grade-tabs">
        ${[1, 2, 3, 4, 5, 6].map((n) => `<button class="grade-tab ${g === n ? "on" : ""}" data-act="grade" data-v="${n}">${n}학년</button>`).join("")}
      </div>
      <div class="class-grid">
        ${cards.join("")}
        <button class="btn btn-ghost class-more" data-act="more-class">우리 학년은 반이 더 있었어요</button>
      </div>
      <button class="link-btn" data-act="no-memory" style="align-self:center;margin-bottom:16px">반이 기억 안 나요</button>
      <div class="spacer"></div>
      ${cta}
    </section>`;
  }

  function vApply() {
    const st = (CLASS_STATUS[S.grade] || {})[S.classNo] || { members: 5 };
    const need = st.members >= 5 ? 2 : 1;
    const sils = Array.from({ length: Math.min(st.members, 5) })
      .map(() => `<span class="sil">${ICONS.person}</span>`).join("");
    return `<section class="screen">
      ${obTop(5, "#/class")}
      <h2 class="h-title" style="color:var(--navy)">출석 신청</h2>
      <p class="h-sub">${S.grade}학년 ${S.classNo}반에는 이미 동창들이 있어요. 확인 절차는 딱 세 단계입니다.</p>
      <div class="steps3">
        <div class="step3"><span class="st-num">1</span><p>내 프로필 카드를 제출해요</p></div>
        <div class="step3"><span class="st-num">2</span><p>같은 반 멤버가 나를 알아보는지 확인해요</p></div>
        <div class="step3"><span class="st-num">3</span><p>${need}명이 알아보면 바로 입장돼요</p></div>
      </div>
      <div class="card" style="margin-bottom:16px">
        <div class="row" style="justify-content:space-between;margin-bottom:8px">
          <b style="font-size:14.5px">${S.grade}-${S.classNo} 재실 멤버</b>
          <span class="badge badge-navy">${st.members}명</span>
        </div>
        <div class="member-sil">${sils}</div>
        <p class="tiny" style="margin-top:8px">승인 전에는 멤버 실명이 보이지 않아요. 이 중 ${need}명이 알아보면 입장됩니다.</p>
      </div>
      <div class="idcard">
        <div class="idcard-top"><span>제출할 프로필 카드</span><span>반 내부 공개</span></div>
        <div class="idcard-body">
          <span class="avatar nv">김</span>
          <div>
            <div class="idcard-name">김서연</div>
            <div class="idcard-meta">1995년생 · ${S.entryYear}년 ${esc(school().name)} 입학</div>
          </div>
        </div>
      </div>
      <div class="field">
        <label>기억 한 줄 (선택) — 동창이 나를 알아보게 도와줘요</label>
        <textarea class="input" id="memory" rows="2" placeholder="예: 창가 뒷자리, 급식 2번 줄, 리코더 부장">창가 둘째 줄, 아침마다 우유 당번이었어요.</textarea>
      </div>
      <div class="spacer"></div>
      <button class="btn btn-navy" data-act="apply-submit">프로필 카드 제출하기</button>
    </section>`;
  }

  function vWaiting() {
    const m = S.membership;
    const pct = Math.min(100, Math.round((m.approvals / m.need) * 100));
    return `<section class="screen">
      ${obTop(5, "#/class")}
      <h2 class="h-title" style="color:var(--navy)">동창들이<br/>확인하고 있어요</h2>
      <p class="h-sub">${esc(school().name)} ${S.grade}-${S.classNo} · 보통 하루 안에 확인돼요.</p>
      <div class="card" style="margin-bottom:16px">
        <div class="progress-wrap">
          <div class="prog-num">${m.approvals}<small> / ${m.need}</small></div>
          <div class="prog-bar"><i style="width:${pct}%"></i></div>
          <p class="muted">같은 반 멤버 ${m.need}명이 알아보면 입장됩니다</p>
        </div>
      </div>
      <div class="blur-box" style="margin-bottom:16px">
        <div class="blur-inner">
          <div class="post"><div class="post-head"><span class="avatar sm">박</span><div><div class="post-name">박준호</div></div></div><div class="post-body">창가 둘째 줄 앉던 사람들 다 모여라…</div></div>
          <div class="post"><div class="post-head"><span class="avatar sm">정</span><div><div class="post-name">정다은</div></div></div><div class="post-body">담임 선생님 소식 아는 사람…</div></div>
        </div>
        <div class="blur-note">입장하면 지금 오가는<br/>대화를 볼 수 있어요</div>
      </div>
      <div class="stack">
        <button class="btn btn-ghost" data-act="add-more-school">기다리는 동안 — 중학교 반도 미리 찾아둘까요?</button>
        <div style="text-align:center"><button class="demo-btn" data-act="demo-approve">동창 1명이 나를 알아봤어요</button></div>
      </div>
    </section>`;
  }

  function vCreate() {
    return `<section class="screen">
      ${obTop(5, "#/class")}
      <h2 class="h-title">${S.grade}학년 ${S.classNo}반,<br/>첫 번째 출석이에요</h2>
      <p class="h-sub">아직 아무도 없는 게 아니라 — 서연님이 문을 여는 거예요. 뒤에 오는 동창은 도착만 하면 됩니다.</p>
      <div class="stack" style="margin-bottom:20px">
        <div class="todo-card"><span class="sc-num">1</span><div><b>방명록 첫 글 남기기</b><p>나중에 온 동창의 첫 읽을거리가 돼요</p></div></div>
        <div class="todo-card"><span class="sc-num">2</span><div><b>동창에게 초대 링크 보내기</b><p>초대받으면 가입이 1단계로 줄어요</p></div></div>
        <div class="todo-card"><span class="sc-num">3</span><div><b>출석부에 기억나는 이름 적기</b><p>그 이름의 주인이 오면 "네 자리가 비어 있었어"</p></div></div>
      </div>
      <div class="notice">${ICONS.info}<span>두 번째 동창이 와서 서로 알아보면 <b>인증된 반</b>으로 승격돼요. 그전까지는 예비 반으로 표시됩니다.</span></div>
      <div class="spacer"></div>
      <button class="btn btn-green" data-act="create-open">반 열고 들어가기</button>
    </section>`;
  }

  function vHome() {
    const isFounder = S.membership.status === "founder";
    let feedHtml = "";
    if (isFounder) {
      feedHtml = `
        <div class="founder-banner"><b>1호 출석 완료.</b> 아직 예비 반이에요 — 동창이 한 명만 더 오면 서로 확인하고 인증된 반이 됩니다.</div>
        <div class="feed">
          <div class="post prompt-card">
            <div class="pc-label">추억 프롬프트</div>
            <div class="post-body">첫 글로, 우리 반에서 제일 기억에 남는 순간을 남겨볼까요?</div>
            <button class="pc-btn" data-act="write">방명록 첫 글 쓰기</button>
          </div>
          <div class="stack">
            <button class="btn btn-green" data-go="#/invite">동창 초대 링크 보내기</button>
            <button class="btn btn-ghost" data-go="#/roster">출석부에 기억나는 이름 적기</button>
          </div>
        </div>`;
    } else {
      const posts = FEED_POSTS.map((p) => {
        if (p.type === "welcome") return `
          <div class="post welcome">
            <div class="wp-pin">환영 · 24시간 고정</div>
            <div class="post-body">${esc(p.body)}</div>
          </div>`;
        if (p.type === "prompt") return `
          <div class="post prompt-card">
            <div class="pc-label">추억 프롬프트</div>
            <div class="post-body">${esc(p.body)}</div>
            <button class="pc-btn" data-act="write">답 남기기</button>
          </div>`;
        return `
          <div class="post">
            <div class="post-head">
              <span class="avatar sm">${esc(p.initial)}</span>
              <div><div class="post-name">${esc(p.author)}</div><div class="post-time">${esc(p.time)}</div></div>
            </div>
            <div class="post-body">${esc(p.body)}</div>
            <div class="post-foot"><span>${ICONS.chat}댓글 ${p.comments}</span><span>${ICONS.heart}공감 ${p.likes}</span></div>
          </div>`;
      }).join("");
      feedHtml = `<div class="feed">${posts}</div>`;
    }
    return `<section class="screen has-tabbar" style="padding-top:0">
      ${classHeader("feed")}
      ${feedHtml}
      <div class="composer">
        <span class="avatar sm">김</span>
        <input placeholder="우리 반에 한 줄 남기기" />
        <button class="btn btn-green btn-sm" data-act="write">남기기</button>
      </div>
    </section>${tabbar("home")}`;
  }

  function vRoster() {
    const isFounder = S.membership.status === "founder";
    const joined = isFounder ? 1 : ROSTER.filter((r) => r.type === "joined" || r.type === "me").length;
    const rows = ROSTER.map((r) => {
      if (r.type === "me" || (isFounder && r.no === 1)) {
        return `<div class="roster-row"><span class="rr-num">${r.no}</span>
          <span class="avatar sm">김</span><span class="rr-name">김서연 <span class="rr-me">나</span></span></div>`;
      }
      if (isFounder) {
        return `<div class="roster-row vacant"><span class="rr-num">${r.no}</span>
          <span class="rr-name">빈칸</span>
          <button class="rr-invite" data-act="write-name">이름 적기</button></div>`;
      }
      if (r.type === "joined") {
        return `<div class="roster-row"><span class="rr-num">${r.no}</span>
          <span class="avatar sm">${esc(r.name[0])}</span><span class="rr-name">${esc(r.name)}</span>
          <span class="rr-tag">출석</span></div>`;
      }
      if (r.type === "vacant") {
        return `<div class="roster-row vacant"><span class="rr-num">${r.no}</span>
          <span class="rr-name">${esc(r.name)} · 빈자리</span>
          <button class="rr-invite" data-act="invite-one" data-name="${esc(r.name)}">초대하기</button></div>`;
      }
      return `<div class="roster-row vacant"><span class="rr-num">${r.no}</span>
        <span class="rr-name" style="color:var(--ink-faint)">빈칸</span>
        <button class="rr-invite" data-act="write-name" style="background:var(--paper-2);color:var(--ink-soft)">이름 적기</button></div>`;
    }).join("");
    return `<section class="screen has-tabbar" style="padding-top:0">
      ${classHeader("roster")}
      <div class="roster">
        <div class="roster-head"><b>출석부</b><span class="muted">${joined}명 출석 · ${ROSTER.length}칸</span></div>
        ${rows}
      </div>
      <p class="tiny" style="margin-top:10px;padding:0 2px">빈자리의 이름은 멤버가 기억으로 적어둔 것으로, 본인이 가입하기 전까지는 마스킹돼요. 본인 요청 시 바로 지워드립니다.</p>
    </section>${tabbar("home")}`;
  }

  function vInvite() {
    const link = `banchang.app/j/handeul-${S.grade || 6}-${S.classNo || 2}-${S.entryYear || 2002}`;
    return `<section class="screen has-tabbar">
      <h2 class="h-title">동창 초대</h2>
      <p class="h-sub">초대 링크로 들어오면 학교·연도·반이 미리 채워져서, 가입이 1단계로 줄어요.</p>
      <div class="sec-label">공유 미리보기</div>
      <div class="preview-card" style="margin-bottom:18px">
        <div class="preview-band"><span class="ch-plate">${S.grade || 6}-${S.classNo || 2}</span></div>
        <div class="preview-body"><b>${S.entryYear || 2002}년 ${esc(school().name)} ${S.grade || 6}-${S.classNo || 2}, 출석부 다시 펼쳤다.</b><br/><span class="muted">너 어디냐 — 반창회에서 기다리는 중</span></div>
      </div>
      <div class="sec-label">반 전용 초대 링크</div>
      <div class="invite-link" style="margin-bottom:12px"><span style="flex:1">${link}</span>
        <button class="btn btn-soft btn-sm" data-act="copy-link" data-link="${link}">복사</button>
      </div>
      <div class="share-grid" style="margin-bottom:18px">
        <button class="share-btn" data-act="share-kakao"><span class="share-ico" style="background:#FEE500;color:#3C1E1E">K</span>카카오톡</button>
        <button class="share-btn" data-act="share-sms"><span class="share-ico" style="background:var(--green-soft);color:var(--green)">M</span>문자</button>
      </div>
      <div class="card" style="margin-bottom:12px">
        <div class="stat-big"><b>${S.invited}명</b><span class="muted">이 내 초대로 출석했어요</span></div>
      </div>
      <div class="notice">${ICONS.info}<span>초대 링크는 <b>7일 뒤 만료</b>되고, 링크로 누가 들어오면 발급자인 서연님에게 알림이 가요.</span></div>
    </section>${tabbar("invite")}`;
  }

  function vNotif() {
    const reviewCard = S.reviewed ? "" : `
      <div class="notif-group">
        <h3>인증 요청</h3>
        <button class="notif-item hot" data-go="#/review">
          <span class="ni-ico nv">${ICONS.person}</span>
          <span class="ni-body"><b>${esc(REVIEW_TARGET.name)}</b>님이 <b>${esc(REVIEW_TARGET.klass)}</b> 출석을 신청했어요. 알아보시겠어요?
            <span class="ni-time">10분 전 · 내 확인이 필요해요</span></span>
        </button>
      </div>`;
    const doneCard = S.reviewed ? `
      <button class="notif-item">
        <span class="ni-ico gr">${ICONS.check}</span>
        <span class="ni-body">${esc(REVIEW_TARGET.name)}님 인증에 참여했어요. 결과가 확정되면 알려드릴게요.
          <span class="ni-time">방금 전</span></span>
      </button>` : "";
    return `<section class="screen has-tabbar">
      <h2 class="h-title">알림</h2>
      <p class="h-sub">인증 요청은 항상 맨 위에 있어요.</p>
      ${reviewCard}
      <div class="notif-group">
        <h3>반 소식</h3>
        <button class="notif-item" data-go="#/home">
          <span class="ni-ico gr">${ICONS.chat}</span>
          <span class="ni-body"><b>한들초 6-2</b>에 새 글 2개가 올라왔어요.<span class="ni-time">1시간 전</span></span>
        </button>
        <button class="notif-item" data-go="#/home">
          <span class="ni-ico yl">${ICONS.heart}</span>
          <span class="ni-body"><b>박준호</b>님이 내 환영 글에 공감했어요.<span class="ni-time">2시간 전</span></span>
        </button>
      </div>
      <div class="notif-group">
        <h3>시스템</h3>
        ${doneCard}
        <button class="notif-item">
          <span class="ni-ico gr">${ICONS.check}</span>
          <span class="ni-body"><b>한들초 6-2 인증 완료.</b> 동창 2명이 서연님을 알아봤어요.<span class="ni-time">오늘</span></span>
        </button>
      </div>
    </section>${tabbar("notif")}`;
  }

  function vReview() {
    const t = REVIEW_TARGET;
    return `<section class="screen has-tabbar">
      <div class="ob-top"><button class="back-btn" data-go="#/notif">${ICONS.back}</button></div>
      <h2 class="h-title" style="color:var(--navy)">이 분,<br/>같은 반이 맞나요?</h2>
      <p class="h-sub">${esc(t.klass)} 출석 신청 · 서연님은 이 반의 인증 멤버예요.</p>
      <div class="idcard">
        <div class="idcard-top"><span>신청자 프로필 카드</span><span>확인 요청</span></div>
        <div class="idcard-body">
          <span class="avatar nv">${esc(t.initial)}</span>
          <div>
            <div class="idcard-name">${esc(t.name)}</div>
            <div class="idcard-meta">${esc(t.meta)}</div>
            <div style="margin-top:6px"><span class="badge badge-green">${esc(t.cross)}</span></div>
          </div>
        </div>
      </div>
      <div class="memory-quote"><small>기억 한 줄</small>${esc(t.memory)}</div>
      <div class="review-btns">
        <button class="rb know" data-act="review" data-v="know"><span>알아요</span><small>같은 반이 맞아요</small></button>
        <button class="rb" data-act="review" data-v="unsure"><span>모르겠어요</span><small>판단에 반영되지 않아요</small></button>
        <button class="rb no" data-act="review" data-v="no"><span>아닌 것 같아요</span><small>익명으로 집계돼요</small></button>
      </div>
      <p class="tiny" style="margin-top:14px;text-align:center">거절은 누적돼도 바로 차단되지 않고 운영진이 확인해요.</p>
    </section>${tabbar("notif")}`;
  }

  function vProfile() {
    const m = S.membership.status;
    const elemStatus = m === "member" ? `<span class="badge badge-green">인증됨</span>`
      : m === "founder" ? `<span class="badge badge-hl">예비 반</span>`
      : m === "pending" ? `<span class="badge badge-navy">확인 중</span>`
      : `<span class="badge badge-line">미등록</span>`;
    return `<section class="screen has-tabbar">
      <h2 class="h-title">내 명찰</h2>
      <p class="h-sub">반 밖에서는 닉네임만 보여요.</p>
      <div class="nametag">
        <div class="nt-band">BANCHANG · NAME TAG</div>
        <div class="nt-body">
          <span class="avatar">김</span>
          <div>
            <div class="nt-name">김서연</div>
            <div class="nt-meta">닉네임 서연 · 1995년생 · 실명은 반 내부 공개</div>
          </div>
        </div>
      </div>
      <div class="sec-label">내 학적</div>
      <div class="list-card">
        <button class="list-row" data-go="#/home">
          <span class="si-kind k초">초</span>
          <span class="lr-main"><span class="lr-title">한들초등학교 6-2</span><span class="lr-sub">2002년 입학</span></span>
          ${elemStatus}
        </button>
        <button class="list-row">
          <span class="si-kind k중">중</span>
          <span class="lr-main"><span class="lr-title">한빛중학교 3-1</span><span class="lr-sub">2008년 입학</span></span>
          <span class="badge badge-green">인증됨</span>
        </button>
        <button class="list-row" data-act="add-more-school">
          <span class="si-kind" style="background:var(--paper-2);color:var(--ink-soft)">+</span>
          <span class="lr-main"><span class="lr-title">학적 추가하기</span><span class="lr-sub">고등학교 반도 찾아보세요</span></span>
        </button>
      </div>
      <div class="sec-label">공개 범위</div>
      <div class="list-card">
        <div class="list-row">
          <span class="lr-main"><span class="lr-title">실명 공개</span><span class="lr-sub">반 내부만 · 변경 불가(신뢰 장치)</span></span>
          <span class="badge badge-navy">고정</span>
        </div>
        <div class="list-row">
          <span class="lr-main"><span class="lr-title">프로필 사진</span><span class="lr-sub">반 내부에만 보여요</span></span>
          <button class="switch on" data-act="toggle-ui"></button>
        </div>
        <div class="list-row">
          <span class="lr-main"><span class="lr-title">부름판 노출 허용</span><span class="lr-sub">동창이 나를 공개로 찾을 수 있어요</span></span>
          <button class="switch" data-act="toggle-ui"></button>
        </div>
      </div>
      <div class="sec-label">계정</div>
      <div class="list-card">
        <button class="list-row" data-act="oos"><span class="lr-main"><span class="lr-title">알림 설정</span></span></button>
        <button class="list-row" data-act="oos"><span class="lr-main"><span class="lr-title">개인정보 처리방침</span></span></button>
        <button class="list-row" data-act="oos"><span class="lr-main"><span class="lr-title">탈퇴</span><span class="lr-sub">반에 남긴 글 처리 방식을 먼저 안내해요</span></span></button>
      </div>
      <div style="text-align:center;margin-top:6px"><button class="demo-btn" data-act="reset">처음부터 다시 보기</button></div>
    </section>${tabbar("profile")}`;
  }

  /* ---------- 라우터 ---------- */
  const ROUTES = {
    "": vSplash, "/": vSplash,
    "/signup": vSignup, "/school": vSchool, "/year": vYear, "/class": vClass,
    "/apply": vApply, "/waiting": vWaiting, "/create": vCreate,
    "/home": vHome, "/roster": vRoster, "/invite": vInvite,
    "/notif": vNotif, "/review": vReview, "/profile": vProfile,
  };

  function render() {
    const path = location.hash.replace(/^#/, "");
    const view = ROUTES[path] || vSplash;
    $app.innerHTML = view();
    bind();
    window.scrollTo(0, 0);
  }

  /* ---------- 이벤트 ---------- */
  function bind() {
    $app.querySelectorAll("[data-go]").forEach((el) =>
      el.addEventListener("click", () => { location.hash = el.dataset.go; }));

    const on = (sel, fn) => $app.querySelectorAll(sel).forEach((el) =>
      el.addEventListener("click", () => fn(el)));

    on('[data-act="login"]', () => modal("프로토타입 안내", "로그인은 정식 버전 범위예요. '우리 반 찾으러 가기'로 전체 플로우를 볼 수 있어요."));
    on('[data-act="send-code"]', () => { ui.signupCodeSent = true; render(); toast("인증번호를 보냈어요 (데모)"); });
    on('[data-act="signup-done"]', () => {
      S.user = { name: MY.name, nick: MY.nick }; save(); location.hash = "#/school";
    });

    const q = $app.querySelector("#schoolQ");
    if (q) q.addEventListener("input", () => {
      ui.query = q.value; render();
      const nq = $app.querySelector("#schoolQ");
      nq.focus(); nq.setSelectionRange(nq.value.length, nq.value.length);
    });
    on('[data-act="region"]', (el) => { ui.region = el.dataset.v; render(); });
    on('[data-act="kind"]', (el) => {
      const k = el.dataset.v;
      ui.kinds.has(k) ? ui.kinds.delete(k) : ui.kinds.add(k);
      render();
    });
    on('[data-act="closed-toggle"]', () => { ui.closedOn = !ui.closedOn; render(); });
    on('[data-act="pick-school"]', (el) => {
      S.schoolId = Number(el.dataset.id); S.entryYear = null; save(); location.hash = "#/year";
    });

    on('[data-act="year-mode"]', (el) => { ui.yearMode = el.dataset.v; render(); });
    on('[data-act="pick-year"]', (el) => {
      const y = Number(el.dataset.v);
      S.entryYear = ui.yearMode === "entry" ? y : y - 6; save(); render();
    });
    const birth = $app.querySelector("#birth");
    if (birth) birth.addEventListener("input", () => { ui.birth = birth.value; });
    on('[data-act="calc-year"]', () => {
      const b = Number(ui.birth || 0);
      if (b < 1940 || b > 2015) { toast("출생연도 4자리를 입력해 주세요"); return; }
      S.entryYear = b + 7; save(); render();
      toast(`${b}년생이면 보통 ${b + 7}년에 입학했어요 (빠른년생은 한 해 앞일 수 있어요)`);
    });
    on('[data-act="year-next"]', () => { ui.gradeTab = 6; location.hash = "#/class"; });

    on('[data-act="grade"]', (el) => { ui.gradeTab = Number(el.dataset.v); render(); });
    on('[data-act="pick-class"]', (el) => {
      S.grade = Number(el.dataset.g); S.classNo = Number(el.dataset.n); save(); render();
    });
    on('[data-act="more-class"]', () => modal("반 추가", "학교·연도마다 반 개수가 달라서, 실제 서비스에서는 반을 직접 추가할 수 있어요. (프로토타입 범위 외)"));
    on('[data-act="no-memory"]', () => modal("학년 대기실", "반이 기억 안 나면 같은 학년 전체가 모이는 '학년 대기실'로 갈 수 있어요. 대화하다 보면 몇 반이었는지 떠오르거든요. (프로토타입 v1 범위 외)"));

    on('[data-act="apply-submit"]', () => {
      S.membership = { status: "pending", approvals: 0, need: 2 }; save(); location.hash = "#/waiting";
    });
    on('[data-act="demo-approve"]', () => {
      S.membership.approvals += 1;
      if (S.membership.approvals >= S.membership.need) {
        S.membership.status = "member"; save();
        toast("동창 2명이 알아봤어요 — 6-2 입장!");
        setTimeout(() => { location.hash = "#/home"; }, 500);
      } else { save(); render(); toast("승인 1/2 — 한 명 더 확인하면 입장돼요"); }
    });
    on('[data-act="add-more-school"]', () => modal("학적 추가", "초·중·고 반을 여러 개 등록할 수 있어요. 프로토타입에서는 한들초 6-2 흐름만 열어뒀어요."));

    on('[data-act="create-open"]', () => {
      S.membership = { status: "founder", approvals: 0, need: 2 }; save(); location.hash = "#/home";
    });

    on('[data-act="write"]', () => toast("글쓰기는 프로토타입 범위 외 — 흐름만 확인해 주세요"));
    on('[data-act="write-name"]', () => modal("빈자리에 이름 적기", "기억나는 동창 이름을 적어두면 초대 목록이 되고, 그 사람이 가입하면 '네 자리가 비어 있었어' 화면으로 맞이해요. (프로토타입 범위 외)"));
    on('[data-act="invite-one"]', (el) => { toast(`${el.dataset.name}님 초대 링크를 준비했어요`); setTimeout(() => { location.hash = "#/invite"; }, 400); });

    on('[data-act="copy-link"]', (el) => {
      const link = "https://" + el.dataset.link;
      if (navigator.clipboard) navigator.clipboard.writeText(link).catch(() => {});
      toast("초대 링크를 복사했어요");
    });
    on('[data-act="share-kakao"]', () => toast("카카오톡 공유는 정식 버전에서 열려요"));
    on('[data-act="share-sms"]', () => toast("문자 공유는 정식 버전에서 열려요"));

    on('[data-act="review"]', (el) => {
      S.reviewed = true; save();
      const v = el.dataset.v;
      toast(v === "know" ? "윤도현님 인증에 '알아요'로 참여했어요"
        : v === "unsure" ? "판단을 보류했어요 — 정족수에 반영되지 않아요"
        : "익명으로 집계했어요 — 운영진이 함께 확인해요");
      setTimeout(() => { location.hash = "#/notif"; }, 500);
    });

    on('[data-act="toggle-ui"]', (el) => el.classList.toggle("on"));
    on('[data-act="oos"]', () => modal("프로토타입 안내", "이 항목은 정식 버전 범위예요."));
    on('[data-act="reset"]', () => { localStorage.removeItem(KEY); S = defaultState(); ui.signupCodeSent = false; location.hash = "#/"; render(); });
  }

  window.addEventListener("hashchange", render);
  render();
})();
