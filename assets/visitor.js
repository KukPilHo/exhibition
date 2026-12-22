// 관람객 영상: 남은 자리, 진행 상황, 오늘의 하루들, 내 영상 페이지(day.html)
// API_BASE, esc, loadJSON 은 app.js 에 있다
const BUSY = ["queued", "approved", "running"];
const MINE_KEY = "exhibit20s.days.v1";
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const posterOf = (url) => String(url || "").replace(/\.mp4$/, ".jpg");
const clock = (v) => { const [h, m] = String(v || "0:0").split(":").map(Number); return `${h < 12 ? "오전" : "오후"} ${h % 12 || 12}:${String(m).padStart(2, "0")}`; };
const dayLink = (id) => new URL(`day.html#${id}`, location.href).href;

const readMine = () => { try { return JSON.parse(localStorage.getItem(MINE_KEY) || "[]"); } catch (e) { return []; } };
const writeMine = (list) => { try { localStorage.setItem(MINE_KEY, JSON.stringify(list.slice(0, 30))); return true; } catch (e) { return false; } };
const myRecord = (videoId) => readMine().find((r) => r.video && r.video.id === videoId);
function patchMine(videoId, fields) {
  const list = readMine();
  const r = list.find((x) => x.video && x.video.id === videoId);
  if (r) { r.video = { ...r.video, ...fields }; writeMine(list); }
}

async function api(path, body) {
  const r = await fetch(API_BASE + path, { cache: "no-store", ...(body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}) });
  if (!r.ok) { const e = new Error(path); e.status = r.status; throw e; }
  return r.json();
}
// 무료 서버는 쉬다가 첫 접속에 깨어난다(약 1분). 그동안 몇 번 다시 물어본다
async function apiAwake(path, tries = 9) {
  for (let i = 0; ; i++) {
    try { return await api(path); }
    catch (e) { if ((e.status && e.status < 500) || i >= tries) throw e; await wait(8000); }
  }
}

/* ---------------- 남은 자리 ---------------- */
let SEATS = null;
const seatsOpen = () => !!SEATS && !SEATS.paused && SEATS.today_left > 0 && !(SEATS.needs_code && !entryCode());

async function renderSeats() {
  const box = document.getElementById("seats");
  if (!box) return;
  try { SEATS = await apiAwake("/state"); }
  catch (e) { box.innerHTML = `<p class="seats-line">지금은 영상 접수를 확인할 수 없습니다. 원문 카드는 바로 받을 수 있습니다.</p>`; return; }
  const s = SEATS;
  const taken = Math.min(s.cap, s.cap - s.left);
  let head, line;
  if (s.needs_code && !entryCode()) { head = "영상은 전시장에서 만들 수 있습니다"; line = "전시장 QR로 들어오면 내 하루가 영상으로도 만들어집니다. 원문 카드는 어디서나 받을 수 있습니다."; }
  else if (s.left <= 0) { head = `영상 자리 ${s.cap}개가 모두 찼습니다`; line = "원문 카드는 계속 받을 수 있습니다."; }
  else if (s.paused) { head = "영상 접수를 잠시 멈췄습니다"; line = "지금 적으면 원문 카드를 바로 받고, 접수가 다시 열리면 영상도 만들어집니다."; }
  else if (s.today_left <= 0) { head = "오늘 영상 자리가 모두 찼습니다"; line = "내일 다시 열립니다. 원문 카드는 지금 받을 수 있습니다."; }
  else { head = `영상 자리 ${s.today_left}개가 남았습니다`; line = `적은 하루는 ${s.seconds}초 영상으로 만들어져, 동의하면 오늘의 하루들에 걸립니다.`; }
  if (!s.live) line += " 지금은 시험 운영 중이라 시험 영상이 나옵니다.";
  const dots = s.cap > 0 && s.cap <= 120
    ? `<div class="seat-dots" role="img" aria-label="전체 ${s.cap}자리 가운데 ${taken}자리가 찼습니다">${Array.from({ length: s.cap }, (_, i) => `<i${i < taken ? ' class="on"' : ""}></i>`).join("")}</div>` : "";
  box.innerHTML = `<p class="seats-head">${esc(head)}</p>${dots}<p class="seats-line">${esc(line)}</p>`;
  const btn = document.getElementById("day-submit");
  if (btn) btn.textContent = seatsOpen() || (s.paused && s.left > 0) ? "원문 카드와 영상 만들기" : "나의 원문 카드 받기";
}

/* ---------------- 진행 상황 ---------------- */
function etaText(v) {
  if (!SEATS || !SEATS.typical_sec) return "몇 분 걸릴 수 있습니다.";
  const turns = v.status === "running" ? 1 : Math.floor((v.position || 0) / Math.max(1, SEATS.parallel)) + 1;
  return `보통 ${Math.max(1, Math.ceil((turns * SEATS.typical_sec) / 60))}분 안에 끝납니다.`;
}
const KEEP = "이 화면을 닫아도 됩니다. 다시 열면 이어서 보입니다.";
const VIDEO_TEXT = (v) => ({
  sending: "영상 요청을 보내는 중입니다.",
  waking: "쉬고 있던 서버를 깨우는 중입니다. 1분쯤 걸릴 수 있습니다. 이 화면을 그대로 두세요.",
  queued: `기획자가 확인한 뒤 만들기 시작합니다. ${KEEP}`,
  approved: `${v.position ? `앞에 ${v.position}건이 있습니다. ` : "곧 시작합니다. "}${etaText(v)} ${KEEP}`,
  running: `내 하루를 영상으로 만드는 중입니다. ${etaText(v)} ${KEEP}`,
  failed: v.blocked ? "적은 문장이 영상 생성 서비스의 내용 검수에 걸려 만들지 못했습니다. 하던 일이나 손에 든 것을 바꿔 다시 적어 보세요. 카드는 그대로 남습니다."
    : "영상을 만들지 못했습니다. 잠시 뒤 다시 적어 보세요. 카드는 그대로 남습니다.",
  rejected: v.reason === "banned_word" ? "영상으로 만들 수 없는 표현이 있어 카드만 만들었습니다. 표현을 바꿔 다시 적어 보세요."
    : v.reason === "required" ? "나의 모습과 있던 곳을 적어야 영상이 만들어집니다." : "적은 내용을 확인하지 못해 카드만 만들었습니다.",
  capped: "오늘 영상 자리가 모두 찼습니다. 카드는 그대로 남습니다.",
  closed: "이번 전시의 영상 자리가 모두 찼습니다. 카드는 그대로 남고, 다른 관람객의 하루는 오늘의 하루들에서 볼 수 있습니다.",
  already: "이 휴대폰으로는 이미 영상을 만들었습니다. 한 사람이 한 편씩 만들 수 있습니다.",
  no_code: "영상은 전시장 QR로 들어왔을 때 만들어집니다. 카드는 그대로 남습니다.",
  no_appearance: "나의 모습을 적으면 영상도 함께 만들어집니다.",
  removed: "이 영상은 지웠습니다.",
  not_ready: "영상 접수를 준비하고 있습니다. 카드는 그대로 남습니다.",
  offline: "영상 서버에 연결하지 못했습니다. 카드는 그대로 남습니다. 잠시 뒤 다시 적어 보세요.",
}[v.status] || "");

const STEPS = ["접수", "순서 기다림", "만드는 중", "등록"];
const STEP_AT = { sending: 0, waking: 0, queued: 1, approved: 1, running: 2, done: 3 };
function trackHTML(v) {
  const at = STEP_AT[v.status];
  const list = at === undefined ? "" : `<ol class="track">${STEPS.map((t, i) =>
    `<li class="${i < at ? "past" : i === at ? "now" : ""}"${i === at ? ' aria-current="step"' : ""}>${t}</li>`).join("")}</ol>`;
  return `${list}<p class="vs-line" role="status">${esc(VIDEO_TEXT(v))}</p>`;
}

function pollStatus(id, onChange) { // 끝날 때까지 상태를 물어본다. 돌려준 함수를 부르면 멈춘다
  let stop = false;
  (async () => {
    for (let i = 0; i < 720 && !stop; i++) {
      await wait(i === 0 ? 1500 : document.hidden ? 30000 : 8000);
      if (stop) return;
      try {
        const s = await api(`/status/${id}`);
        patchMine(id, s);
        onChange(s);
        if (!BUSY.includes(s.status)) return;
      } catch (e) {
        if (e.status === 404) { onChange({ status: "removed" }); return; }
      }
    }
  })();
  return () => { stop = true; };
}

/* ---------------- 오늘의 하루들 ---------------- */
const galleryShown = new Set();
async function renderGallery(lines, first = true) {
  const sec = document.getElementById("gallery");
  const grid = document.getElementById("gallery-grid");
  let list;
  try { list = await (first ? apiAwake("/gallery") : api("/gallery")); } catch (e) { return; }
  if (!Array.isArray(list)) return;
  sec.hidden = false;
  const lead = document.getElementById("gallery-lead");
  if (!list.length) {
    lead.textContent = "아직 걸린 영상이 없습니다. 위에서 하루를 적으면 이 자리의 첫 번째 영상이 됩니다.";
    grid.innerHTML = "";
    return;
  }
  lead.textContent = `공개에 동의한 관람객 ${list.length}명의 하루입니다. 완성되는 대로 이곳과 상영관에 자동으로 걸립니다.`;
  const mine = new Set(readMine().map((r) => r.video && r.video.id).filter(Boolean));
  grid.innerHTML = list.map((g) => {
    const l = lines.find((x) => x.id === g.line_id);
    const fresh = !first && !galleryShown.has(g.id);
    return `<a class="g-item${fresh ? " fresh" : ""}" href="day.html#${esc(g.id)}">
      <span class="g-pic"><img src="${esc(posterOf(g.video_url))}" alt="" loading="lazy" width="360" height="640"><span class="ai-badge">AI 재현</span>${mine.has(g.id) ? '<span class="mine-badge">내 하루</span>' : ""}<span class="g-play" aria-hidden="true"></span></span>
      <span class="g-cap"><strong>${esc(clock(g.day_time))} ${esc(g.place)}</strong>${g.doing ? `<span>${esc(g.doing)}</span>` : ""}${l ? `<span class="g-pair">${esc(l.year)} ${esc(l.person)}의 하루와 가까움</span>` : ""}</span></a>`;
  }).join("");
  list.forEach((g) => galleryShown.add(g.id));
}

/* ---------------- 공유, 저장 ---------------- */
async function shareDay(id, note) {
  const url = dayLink(id);
  if (navigator.share && matchMedia("(pointer: coarse)").matches) {
    try { await navigator.share({ title: "2026년 나의 하루", url }); return; }
    catch (e) { if (e && e.name === "AbortError") return; }
  }
  try { await navigator.clipboard.writeText(url); note.textContent = "주소를 복사했습니다."; }
  catch (e) { note.textContent = url; }
}
const saveURL = (url) => `${url}${String(url).includes("?") ? "&" : "?"}download=my-day-2026.mp4`; // Supabase 저장소는 download 값이 있으면 파일로 내려 준다

/* ---------------- 내 영상 페이지 (day.html) ---------------- */
function pairHTML(l) {
  return `<div class="card-ex">
    <p class="eyebrow">가장 가까운 하루</p>
    <p class="who">${esc(l.year)} ${esc(l.book)} ${esc(l.person)}, ${esc(l.ageText)}</p>
    <p class="where">${esc(l.where)}</p>
    <blockquote>${esc(l.quote)}</blockquote>
    <p class="src">${esc(l.src)}</p>
  </div>`;
}

let stopPoll = null;
async function renderDay() {
  if (!window.__dayBound) { window.__dayBound = true; addEventListener("hashchange", () => { renderDay(); scrollTo(0, 0); }); }
  if (stopPoll) { stopPoll(); stopPoll = null; }
  const root = document.getElementById("day");
  const say = (h, p) => { root.innerHTML = `<div class="day-msg"><h1>${esc(h)}</h1><p>${esc(p)}</p><a class="btn" href="index.html#gallery">오늘의 하루들 보기</a></div>`; };
  const id = decodeURIComponent(location.hash.slice(1));
  const [data, days] = await Promise.all([loadData(), loadJSON("data/days.json")]);
  if (!id || !API_BASE) return say("영상 주소가 맞지 않습니다", "오늘의 하루들에서 영상을 골라 주세요.");
  root.innerHTML = `<div class="day-msg"><p class="vs-line">영상을 불러오는 중입니다. 서버가 쉬고 있었다면 1분쯤 걸릴 수 있습니다.</p></div>`;
  let d;
  try { d = await apiAwake(`/day/${encodeURIComponent(id)}`); }
  catch (e) {
    return e.status === 404 ? say("이 영상은 볼 수 없습니다", "지워졌거나 주소가 맞지 않습니다.") : say("영상을 불러오지 못했습니다", "잠시 뒤 새로고침해 주세요.");
  }
  if (BUSY.includes(d.status)) { try { SEATS = await api("/state"); } catch (e) { /* 예상 시간 없이 보여 준다 */ } }
  const rec = myRecord(d.id); // 이 휴대폰에서 만든 영상이면 관리 단추를 보여 준다
  const l = days.lines.find((x) => x.id === d.line_id);
  const w = l && data.works.find((x) => x.id === l.work);
  document.title = `${clock(d.day_time)} ${d.place} | 오늘의 하루들`;
  const facts = [["하던 일", d.doing], ["손에 든 것", d.holding], rec && rec.worry ? ["마음에 걸린 일 (나에게만 보임)", rec.worry] : null].filter((x) => x && x[1]);
  root.innerHTML = `
    <p class="crumb"><a href="index.html">전시 메인</a> / <a href="index.html#gallery">오늘의 하루들</a></p>
    <div class="day-grid">
      <div class="day-screen" id="day-screen"></div>
      <div class="day-text">
        <p class="eyebrow">2026년의 하루${d.dry_run ? " (시험 영상)" : ""}</p>
        <h1>${esc(clock(d.day_time))}<br>${esc(d.place)}</h1>
        ${facts.length ? `<dl class="day-facts">${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : ""}
        ${l ? pairHTML(l) : ""}
        <div class="result-actions" id="day-actions" hidden>
          <button class="btn primary" type="button" id="do-share">주소 보내기</button>
          <a class="btn" id="do-save" href="#">영상 저장</a>
          ${w && w.video ? `<a class="btn" href="index.html#${esc(w.id)}">${esc(l.person)}의 하루 영상 보기</a>` : ""}
        </div>
        <p class="note" id="share-note" role="status"></p>
        ${rec ? `<div class="owner"><label class="switch"><input type="checkbox" id="own-public"${d.public ? " checked" : ""}> 오늘의 하루들과 상영관에 공개</label>
          <button class="link-btn" type="button" id="own-remove">이 영상 지우기</button>
          <p class="note" id="own-note" role="status"></p></div>`
    : `<p class="day-cta"><a class="btn outline" href="index.html#today">나의 하루도 적어 보기</a></p>`}
      </div>
    </div>`;
  const screen = document.getElementById("day-screen");
  const draw = (v) => {
    if (v.status === "done" && v.video_url) {
      screen.innerHTML = `<div class="vclip big"><video src="${esc(v.video_url)}" poster="${esc(posterOf(v.video_url))}" controls playsinline loop muted autoplay preload="metadata"></video><span class="ai-badge">AI 재현</span></div>
        <p class="note">적은 문장을 바탕으로 한 AI 재현이며, 실제 인물이 아닙니다.</p>`;
      document.getElementById("day-actions").hidden = false;
      document.getElementById("do-save").href = saveURL(v.video_url);
    } else screen.innerHTML = `<div class="day-wait">${trackHTML(v)}</div>`;
  };
  draw(d);
  if (BUSY.includes(d.status)) stopPoll = pollStatus(d.id, draw);
  document.getElementById("do-share").onclick = () => shareDay(d.id, document.getElementById("share-note"));
  if (!rec) return;
  const note = document.getElementById("own-note");
  const box = document.getElementById("own-public");
  box.onchange = async () => {
    box.disabled = true;
    try {
      const r = await api(`/day/${d.id}/public`, { device_id: deviceId(), public: box.checked });
      patchMine(d.id, { public: r.public });
      note.textContent = r.public ? "오늘의 하루들과 상영관에 공개했습니다." : "공개를 껐습니다. 이 주소를 아는 사람만 볼 수 있습니다.";
    } catch (e) { box.checked = !box.checked; note.textContent = "바꾸지 못했습니다. 잠시 뒤 다시 해 보세요."; }
    box.disabled = false;
  };
  const del = document.getElementById("own-remove");
  del.onclick = async () => {
    if (del.dataset.sure !== "1") {
      del.dataset.sure = "1"; del.textContent = "정말 지우기"; del.classList.add("sure");
      note.textContent = "영상과 적은 문장이 모두 지워지고 되돌릴 수 없습니다. 새 영상은 다시 만들 수 없습니다.";
      return;
    }
    del.disabled = true;
    try {
      await api(`/day/${d.id}/remove`, { device_id: deviceId() });
      patchMine(d.id, { status: "removed", video_url: null });
      if (stopPoll) { stopPoll(); stopPoll = null; }
      say("영상을 지웠습니다", "영상과 적은 문장을 서버에서 모두 지웠습니다.");
    } catch (e) {
      del.disabled = false;
      note.textContent = e.status === 409 ? "지금 만드는 중이라 지울 수 없습니다. 완성된 뒤 지워 주세요." : "지우지 못했습니다. 잠시 뒤 다시 해 보세요.";
    }
  };
}

/* ---------------- 상영관의 관람객 영상 옆 글 ---------------- */
function playSideHTML(g, l) {
  return `<p class="ps-top">오늘의 하루들, AI 재현 영상</p>
    <p class="ps-time">2026 ${esc(clock(g.day_time))}</p>
    <p class="ps-place">${esc(g.place)}</p>
    ${g.doing ? `<p class="ps-doing">${esc(g.doing)}</p>` : ""}
    ${l ? `<div class="ps-pair"><p class="ps-who">${esc(l.year)} ${esc(l.book)} ${esc(l.person)}, ${esc(l.ageText)}</p><p class="ps-quote">${esc(l.quote)}</p></div>` : ""}
    <div class="ps-join">${joinQR()}<p>당신의 하루도 적어 보세요<br><span>${esc(location.host)}</span></p></div>`;
}
// 참여 화면 QR. 상영관을 ?code=입장코드 로 열어 두면 코드가 들어간 QR이 나온다
function joinQR() {
  if (typeof qrcode !== "function") return "";
  const u = new URL("index.html", location.href);
  u.search = entryCode() ? `?code=${encodeURIComponent(entryCode())}` : "";
  u.hash = "today";
  const q = qrcode(0, "M");
  q.addData(u.href);
  q.make();
  return `<div class="ps-qr">${q.createSvgTag({ cellSize: 4, margin: 8, scalable: true })}</div>`;
}
