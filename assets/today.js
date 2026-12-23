// QR로 들어오는 화면: 관람객의 하루들이 먼저 나오고, 아래에 나의 하루를 적는 종이가 있다
(async function () {
  takeCode();
  const strip = $("strip"), near = $("near"), title = $("feed-title");
  $("s-prev").innerHTML = ICON.prev; $("s-next").innerHTML = ICON.next;
  let data, lines;
  try { const [a, b] = await Promise.all([loadData(), loadJSON("data/days.json")]); data = a; lines = b.lines; }
  catch (e) { title.textContent = "전시 내용을 불러오지 못했습니다. 잠시 뒤 새로고침해 주세요."; return; }
  const lineOf = (id) => lines.find((l) => l.id === id);
  if (API_BASE) $("foot-ai").firstChild.textContent = "영상은 소설이나 관람객이 적은 문장을 바탕으로 만든 AI 재현이며, 실제 인물이 아닙니다. ";

  /* ---------- 한 장씩 넘기는 화면 ---------- */
  let items = [], at = 0, touched = false, auto = !calm.matches;
  const visitor = (g) => ({ key: g.id, g, l: lineOf(g.line_id), still: stillOf(g.video_url), clip: smallOf(g.video_url), full: g.video_url, when: clock(g.day_time), t: minutes(g.day_time),
    at: placeOf(g), pages: [[]], voice: !!g.say, told: [placeOf(g), g.say || g.story || g.doing].filter(Boolean).join(", ") });
  const novels = data.works.filter((w) => w.loop).map((w) => ({ key: w.id, w, still: w.still, clip: mediaURL(w.loop), full: mediaURL(w.loop), when: `${firstYear(w)}년`,
    subs: [`${w.person}, ${w.ages ? ageName(w.ages[0].n) : w.personAge}`] }));
  const step = () => { const li = strip.children[0]; return li ? li.offsetWidth + parseFloat(getComputedStyle(strip).columnGap || 0) : 1; };
  const goTo = (i, smooth = true) => strip.scrollTo({ left: i * step(), behavior: smooth && !calm.matches ? "smooth" : "instant" });

  function render(list, start) {
    items = list; at = -1;
    const mine = new Set(readMine().map((r) => r.video && r.video.id).filter(Boolean));
    strip.innerHTML = items.map((it, i) => `<li><button class="frame" type="button" data-i="${i}" aria-label="${esc([it.when, it.told || it.subs.join(", ")].join(", "))}, 크게 보기">${frameHTML({ ...it, mine: mine.has(it.key) })}</button></li>`).join("");
    goTo(start, false);
    activate(start);
  }
  function activate(i) {
    if (i === at || !items[i]) return;
    const old = strip.children[at];
    if (old) { old.classList.remove("on"); detachClip(old.firstElementChild); }
    at = i;
    caption();
    const li = strip.children[i], it = items[i];
    li.classList.add("on");
    if (!calm.matches) play();
    [i - 1, i + 1].forEach((k) => { const im = strip.children[k] && strip.children[k].querySelector("img"); if (im) im.loading = "eager"; });
    near.innerHTML = it.g ? (it.l ? `<button class="link" type="button" id="near-open">${esc(it.l.year)}년 ${esc(it.l.person)}의 하루와 가깝습니다</button>` : "")
      : `<button class="link" type="button" id="near-open">${esc(it.w.author)} ${esc(it.w.work)}</button>`;
    paintRuler();
    $("s-prev").disabled = i === 0; $("s-next").disabled = i === items.length - 1;
  }
  // 적은 글을 자막처럼 나누어 차례로 보여 준다. 글이 남아 있으면 같은 영상을 이어 틀고(많아야 다섯 번) 그다음에 넘긴다
  let pager = 0, told = true, laps = 0;
  function caption() {
    clearTimeout(pager);
    const it = items[at], f = strip.children[at].firstElementChild, box = f.querySelector(".lines");
    const pages = it.g ? toldSubs(it.g, Math.max(10, Math.min(18, Math.floor((f.offsetWidth - 36) / (wide.matches ? 14.6 : 12.9))))).subs.map((x) => x[2]) : [];      // 화면 너비에 맞는 글자 수로 줄을 나눈다
    laps = 0; told = pages.length < 2;
    let n = 0;
    const turn = () => {
      box.innerHTML = linesHTML(pages[n]);
      if (pages.length > 1) pager = setTimeout(() => { n = (n + 1) % pages.length; told = told || n === 0; turn(); }, readSec(pages[n]) * 1000);
    };
    if (pages.length) turn();
  }
  function play() {
    const it = items[at], f = strip.children[at].firstElementChild;
    const v = attachClip(f, it.clip, { loop: !auto, fallback: it.full, onEnd: () => {
      laps += 1;
      if (auto && !document.hidden && (told || laps >= 5)) return advance();
      if (!auto) v.loop = true;
      v.play().catch(() => {});
    } });
  }
  function advance() {
    if (at < items.length - 1) goTo(at + 1); else { stopAuto(); play(); }   // 한 바퀴를 다 보여 주면 멈춘다
  }
  function stopAuto() {
    auto = false;
    const v = strip.querySelector("video");
    if (v) v.loop = true;
    paintHold();
  }
  function paintHold() {
    const b = $("hold"), moving = auto && items.length > 1;
    b.hidden = items.length < 2 || calm.matches;
    b.innerHTML = moving ? `${ICON.pause}<span>멈춤</span>` : `${ICON.play}<span>이어 보기</span>`;
    b.setAttribute("aria-label", moving ? "자동으로 넘기기 멈춤" : "자동으로 넘기며 이어 보기");
  }
  $("hold").onclick = () => {
    if (auto) return stopAuto();
    auto = true; paintHold();
    if (at >= items.length - 1) goTo(0);
    else { detachClip(strip.children[at].firstElementChild); play(); }
  };
  function paintRuler() {                         // 하루 24시간 가운데 이 장면이 놓인 자리
    const days = items.filter((x) => x.g);
    $("ruler").innerHTML = days.length ? `<span>0시</span><div>${days.map((x) => `<i class="${x === items[at] ? "on" : ""}" style="left:${(x.t / 14.4).toFixed(2)}%"></i>`).join("")}</div><span>24시</span>` : "";
  }
  let raf = 0;
  strip.addEventListener("scroll", () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => activate(Math.max(0, Math.min(items.length - 1, Math.round(strip.scrollLeft / step())))));
  }, { passive: true });
  const hands = () => { touched = true; if (auto) stopAuto(); };
  ["pointerdown", "wheel", "keydown"].forEach((n) => strip.addEventListener(n, hands, { passive: true }));
  $("s-prev").onclick = () => { hands(); goTo(at - 1); };
  $("s-next").onclick = () => { hands(); goTo(at + 1); };
  addEventListener("resize", () => goTo(at, false));
  document.addEventListener("visibilitychange", () => { const v = strip.querySelector("video"); if (v) { if (document.hidden) v.pause(); else v.play().catch(() => {}); } });

  async function open(i) {
    const it = items[i];
    if (it.w) return openPerson(data.works, await loadJSON("data/scenes.json"), it.key, { onRecord: () => { closeLayer(); setTimeout(() => paper.open("write"), 80); } });
    const days = items.filter((x) => x.g), v = strip.querySelector("video");
    if (v) v.pause();
    Viewer.open(days.map((x) => visitorItem(x.g, x.l)), days.indexOf(it),
      { onClose: (k) => { const n = items.indexOf(days[k]); if (n === at) { const w = strip.querySelector("video"); if (w) w.play().catch(() => {}); } else goTo(n, false); } });
  }
  strip.addEventListener("click", (e) => {
    const f = e.target.closest(".frame[data-i]");
    if (!f) return;
    const i = Number(f.dataset.i);
    if (i === at) open(i); else goTo(i);
  });
  near.addEventListener("click", (e) => { if (e.target.id === "near-open") { hands(); open(at); } });

  /* ---------- 관람객 목록 ---------- */
  let known = null, signature = null;
  function paintWall(days) {
    $("all").hidden = days.length < 2;
    $("wall").innerHTML = days.map((x) => `<li><button type="button" class="w-item" data-key="${esc(x.key)}"><img src="${esc(x.still)}" alt="" loading="lazy" width="360" height="640"><b>${esc(x.when)}</b><span>${esc(placeOf(x.g))}</span></button></li>`).join("");
  }
  $("wall").addEventListener("click", (e) => { const b = e.target.closest("[data-key]"); if (b) { hands(); const i = items.findIndex((x) => x.key === b.dataset.key); goTo(i, false); activate(i); open(i); } });
  function show(list, { focus } = {}) {
    known = list;
    const sig = list.map((g) => g.id).join();
    const days = list.map(visitor).sort((a, b) => a.t - b.t);          // 새벽부터 밤까지, 하루의 순서로 늘어놓는다
    title.textContent = list.length ? `관람객 ${list.length}명이 하루를 남겼습니다` : API_BASE ? "첫 번째 하루를 기다리고 있습니다" : "소설 속 여섯 사람의 하루";
    if (sig === signature && !focus) return;
    signature = sig;
    const next = days.length < 3 ? [...days, ...novels] : days;       // 아직 적을 때는 소설 속 사람들이 뒤를 잇는다
    const now = new Date(), t = now.getHours() * 60 + now.getMinutes();
    const keep = touched && items[at] ? next.findIndex((x) => x.key === items[at].key) : -1;
    const close = days.length ? days.reduce((best, x, i) => (Math.abs(x.t - t) < Math.abs(days[best].t - t) ? i : best), 0) : 0;   // 지금 시각과 가장 가까운 하루부터
    const want = focus ? next.findIndex((x) => x.key === focus) : -1;
    render(next, want >= 0 ? want : keep >= 0 ? keep : close);
    paintWall(days); paintHold();
  }
  async function load(first, focus) {
    if (!API_BASE) return show([]);
    try {
      const list = await (first ? apiAwake("/gallery") : api("/gallery"));
      if (!Array.isArray(list)) throw new Error("gallery");
      store.set("gallery", list.slice(0, 60));
      show(list, { focus });
    } catch (e) { if (known === null) title.textContent = "관람객의 하루를 불러오지 못했습니다"; }
  }

  /* ---------- 아래 종이 ---------- */
  const paper = Paper($("paper"), { data, lines, onWatch: () => scrollTo({ top: 0 }),
    onState: (st, finished) => { paintPeek(); if (finished && finished.consent) load(false, finished.video.id); } });
  function paintPeek() {
    const st = paper.state(), peek = $("peek");
    const v = st.going && st.going.video;
    const [head, side, label, which, tone] = v ? [v.until ? "영상을 만들고 있습니다" : VIDEO_TEXT(v)[0], "", "진행 상황 보기", "making", "line"]
      : st.done ? ["내 하루가 영상이 되었습니다", "", "내 하루 보기", "mine", "ink"] : ["그렇다면 나의 하루는?", seatText(), "나의 하루도 기록하기", "write", "ink"];
    peek.innerHTML = `<p><strong>${esc(head)}</strong>${v && v.until ? `<span data-until="${v.until}" data-total="${v.total}"></span>` : side ? `<span>${esc(side)}</span>` : st.any && which === "write" ? '<button class="link" type="button" data-open="mine">받은 카드 보기</button>' : ""}</p>
      <button class="btn ${tone} full" type="button" data-open="${which}">${esc(label)}</button>`;
    tickWait();
  }
  $("peek").addEventListener("click", (e) => { const b = e.target.closest("[data-open]"); if (b) { if (auto) stopAuto(); if (b.dataset.open === "making") paper.making(); else paper.open(b.dataset.open); } });
  paintPeek();
  paper.resume();

  const route = () => {                          // today.html#write 는 적는 종이를, #mine 은 내 카드를 펼친 채로 연다
    const to = location.hash.slice(1);
    if (to !== "write" && to !== "mine") return;
    history.replaceState(null, "", location.pathname + location.search);
    paper.open(to);
  };
  route();
  addEventListener("hashchange", route);
  const cached = API_BASE ? store.get("gallery", []) : [];
  if (cached.length) show(cached); else setTimeout(() => { if (known === null && signature === null) { signature = ""; render(novels, 0); paintHold(); title.textContent = "관람객의 하루를 불러오는 중입니다"; } }, 1200);
  loadSeats(true).then(() => { paintPeek(); paper.refresh(); });       // 첫 요청이 쉬고 있던 서버를 깨운다
  load(true);
  setInterval(() => { if (!document.hidden) load(false); }, 45000);
})();
