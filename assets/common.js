// 모든 페이지가 함께 쓰는 것: 데이터, 시각 말, 서버 통신, 관람객 기록, 세로 화면 한 장, 이어 보기(뷰어)
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const wide = matchMedia("(min-width: 1000px)");

/* ---------------- 데이터 ---------------- */
let API_BASE = "";
let MEDIA_BASE = "";   // 영상만 다른 곳에 둘 때 works.json 의 exhibition.mediaBase 에 주소를 넣는다
let NAMES = {};        // 기획자가 이름을 붙인 관람객 영상 (works.json 의 exhibition.names)
const nameOf = (g) => NAMES[g.id] || "";
const whose = (g) => `${nameOf(g) || "관람객"}의 하루`;
const placeOf = (g) => [nameOf(g), g.place].filter(Boolean).join(", ");      // 김영훈, 도서관
async function loadJSON(url) {
  const r = await fetch(url, { cache: "no-cache" });
  if (!r.ok) throw new Error(url);
  return r.json();
}
async function loadData() {
  const d = await loadJSON("data/works.json");
  MEDIA_BASE = d.exhibition.mediaBase || "";
  NAMES = d.exhibition.names || {};
  await checkDoor(d.exhibition);
  return d;
}
// 관람객 영상을 지금 받는지 확인한다. 생성 서버가 힉스필드 키를 확인하면 signal 파일에 true 를 적고, 그때부터 저절로 열린다.
// 키가 없거나, 서버나 저장소에 닿지 않으면 API_BASE 를 비워 두고 원문 카드만 드린다
async function checkDoor(ex) {
  const api = (ex.apiBase || "").replace(/\/$/, "");
  let on = !!api;
  if (api && ex.signal) {
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 4000);
    try {
      const r = await fetch(`${ex.signal}?t=${Math.floor(Date.now() / 60000)}`, { signal: stop.signal });
      on = r.ok ? (await r.json()).video === true : false;
      store.set("door", on);
    } catch (e) { on = store.get("door", false); }          // 연결이 잠깐 안 되면 앞서 본 대로
    clearTimeout(t);
  }
  API_BASE = on ? api : "";
  return on;
}
const mediaURL = (p) => (!p || /^https?:/.test(p) || !MEDIA_BASE ? p : MEDIA_BASE.replace(/\/?$/, "/") + p.replace(/^\.?\//, ""));
const firstYear = (w) => String(w.year).slice(0, 4);

/* ---------------- 말 ---------------- */
const batchim = (s) => { const c = String(s).trim().charCodeAt(String(s).trim().length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 > 0; };
const TENS = ["", "열", "스물", "서른", "마흔", "쉰", "예순", "일흔", "여든", "아흔"];
const ageName = (n) => TENS[Math.floor(n / 10)] + ["", "하나", "둘", "셋", "넷", "다섯", "여섯", "일곱", "여덟", "아홉"][n % 10];                   // 스물셋
const ageSal = (n) => (n === 20 ? "스무" : TENS[Math.floor(n / 10)] + ["", "한", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉"][n % 10]) + " 살"; // 스물세 살
// 시각 말은 전시 영상과 같은 일곱 가지를 쓴다
const PARTS = ["심야", "새벽", "아침", "낮", "오후", "저녁", "밤"];
const partOf = (h) => (h < 4 ? "심야" : h < 7 ? "새벽" : h < 11 ? "아침" : h < 15 ? "낮" : h < 18 ? "오후" : h < 21 ? "저녁" : "밤");
const hm = (t) => String(t || "0:0").split(":").map(Number);
const clock = (t) => { const [h, m] = hm(t); return `${partOf(h)} ${h % 12 || 12}:${String(m).padStart(2, "0")}`; };                  // 밤 10:10
const clockKo = (t) => { const [h, m] = hm(t); return `${partOf(h)} ${h % 12 || 12}시${m ? ` ${m}분` : ""}`; };                      // 밤 10시 10분
const dateKo = (d) => { const [y, m, dd] = d.split("-").map(Number); return `${y}년 ${m}월 ${dd}일`; };
const minutes = (t) => { const [h, m] = hm(t); return h * 60 + m; };

// 나이가 같은 소설 속 사람. 정확한 나이가 적힌 인물만 센다
function sameAge(n, works) {
  const all = works.flatMap((w) => (w.ages || []).map((a) => ({ ...a, w, year: a.year || firstYear(w) }))).sort((a, b) => a.year - b.year);
  // 영상이 있는 사람 가운데 나이가 가장 가까운 사람
  const film = all.filter((a) => a.w.loop), d = Math.min(...film.map((a) => Math.abs(a.n - n))), near = film.filter((a) => Math.abs(a.n - n) === d);
  const nearText = near.map((a) => `${a.year}년 ${a.who}(${ageName(a.n)})`).join(", ");
  const hit = all.filter((a) => a.n === n);
  if (hit.length) {
    const names = hit.map((a) => `${a.year}년 ${a.who}`);
    return { hit: d ? [...hit, ...near] : hit, text: `${names.join(", ")}도 ${ageName(n)}${batchim(ageName(n)) ? "이었" : "였"}습니다.${d ? ` 영상으로 옮긴 사람 가운데 가장 가까운 사람은 ${nearText}입니다.` : ""}` };
  }
  if (n < 20 || n > 29) return { hit, text: "소설 속 사람들은 모두 20대입니다. 지금 나이의 하루를 그대로 적어 주세요." };
  // 꼭 같은 나이가 없으면 가장 가까운 사람으로 이어 준다
  const unsaid = works.filter((w) => w.loop && !w.ages).map((w) => ({ w }));                                                                 // 채영신: 나이가 숫자로 적히지 않은 20대
  return { hit: [...near, ...unsaid], text: `${ageName(n)}에 가장 가까운 사람은 ${nearText}입니다. 나이가 숫자로 적히지 않은 1935년 채영신도 20대입니다.` };
}

const HERE = matchMedia("(pointer: coarse)").matches ? "휴대폰" : "컴퓨터";     // 안내 글에서 부르는 이름

/* ---------------- 이 기기에 남는 기록 ---------------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem(`exhibit20s.${k}`); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(`exhibit20s.${k}`, JSON.stringify(v)); return true; } catch (e) { return false; } },
  raw(k) { try { return localStorage.getItem(`exhibit20s.${k}`) || ""; } catch (e) { return ""; } },
  putRaw(k, v) { try { localStorage.setItem(`exhibit20s.${k}`, v); } catch (e) { /* 저장을 막은 브라우저 */ } },
};
const readMine = () => store.get("days.v1", []);
const writeMine = (list) => store.set("days.v1", list.slice(0, 30));
const myRecord = (videoId) => readMine().find((r) => r.video && r.video.id === videoId);
function patchMine(videoId, fields) {
  const list = readMine(), r = list.find((x) => x.video && x.video.id === videoId);
  if (r) { r.video = { ...r.video, ...fields }; writeMine(list); }
}
let tmpDevice = "";
function deviceId() {
  let id = store.raw("device");
  if (!id) {
    id = tmpDevice || (crypto.randomUUID ? crypto.randomUUID() : `d${Date.now()}${Math.random().toString(16).slice(2)}`);
    tmpDevice = id;
    store.putRaw("device", id);
  }
  return id;
}
const entryCode = () => store.raw("code");
// QR 주소에 들어온 입장 코드는 저장하고 주소창에서 지운다. 주소를 나눠도 코드가 따라가지 않는다
function takeCode(keep = false) {
  const u = new URL(location.href), c = u.searchParams.get("code");
  if (!c) return;
  store.putRaw("code", c);
  if (!keep) { u.searchParams.delete("code"); history.replaceState(history.state, "", u); }
}

/* ---------------- 생성 서버 ---------------- */
const BUSY = ["queued", "approved", "running"];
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
const stillOf = (url) => String(url || "").replace(/\.mp4(\?.*)?$/, ".jpg");     // 첫 장면 그림
const smallOf = (url) => String(url || "").replace(/\.mp4(\?.*)?$/, "_s.mp4");   // 미리보기용 작은 영상. 없으면 원본을 튼다
const dayLink = (id) => new URL(`day.html#${id}`, location.href).href;
const saveURL = (url) => `${url}${String(url).includes("?") ? "&" : "?"}download=my-day-2026.mp4`; // Supabase 는 download 값이 있으면 파일로 내려 준다

async function shareLink(url, title, note) {
  if (navigator.share && matchMedia("(pointer: coarse)").matches) {
    try { await navigator.share({ title, url }); return; } catch (e) { if (e && e.name === "AbortError") return; }
  }
  try { await navigator.clipboard.writeText(url); note.textContent = "주소를 복사했습니다."; }
  catch (e) { note.textContent = url; }
}

/* ---------------- 그림 기호 ---------------- */
const icon = (d) => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICON = {
  close: icon('<path d="M6 6l12 12M18 6L6 18"/>'), prev: icon('<path d="M15 5l-7 7 7 7"/>'), next: icon('<path d="M9 5l7 7-7 7"/>'),
  up: icon('<path d="M5 15l7-7 7 7"/>'), down: icon('<path d="M5 9l7 7 7-7"/>'),
  play: icon('<path d="M8 5.5v13l11-6.500z" fill="currentColor"/>'), pause: icon('<path d="M8 5v14M16 5v14"/>'),
  sound: icon('<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16.500 9.500a4 4 0 010 5M19 7a8 8 0 010 10"/>'), mute: icon('<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M17 10l4 4M21 10l-4 4"/>'),
};

/* ---------------- 세로 화면 한 장 ---------------- */
// 전시 영상과 같은 모양: 왼쪽 위 AI 재현, 오른쪽 위 시각, 아래 자막
const linesHTML = (lines) => lines.map((s) => `<span>${esc(s)}</span>`).join("");
const frameHTML = ({ still, when, at, pages = [], subs = [], mine, voice }) => `<img src="${esc(still)}" alt="" loading="lazy" decoding="async" width="360" height="640">
  <span class="ai">AI 재현</span>${when ? `<span class="when">${esc(when)}</span>` : ""}${mine ? '<span class="mine-tag">내 하루</span>' : ""}
  ${subs.length ? `<span class="subs">${linesHTML(subs)}</span>` : ""}${at || pages.length ? `<span class="subs told">${at ? `<b class="at">${esc(at)}</b>` : ""}<span class="lines">${linesHTML(pages[0] || [])}</span>${voice ? `<span class="hear">${ICON.sound}눌러서 목소리 듣기</span>` : ""}</span>` : ""}`;

// 글을 문장으로 나눈다. 3.5시간처럼 띄지 않은 점에서는 나누지 않는다
const sentences = (text) => String(text || "").split(/\n+/).flatMap((p) => p.replace(/\s+/g, " ").trim().match(/[^.!?…]+(?:[.!?…]+(?=[^\s.!?…])[^.!?…]+)*[.!?…]*/g) || []).map((s) => s.trim()).filter(Boolean);
// 두 줄 자막은 길이가 비슷하게, 되도록 쉼표 뒤에서 나눈다 (한 낱말만 아랫줄로 떨어지지 않게)
const LEANS_ON = /(^|\s)(이|그|저|한|두|세|네|첫|몇|못|안|더|또|내|제|새|각)$/;       // 뒷말에 붙는 짧은 말(세 번째, 이 전시, 못 갔다)에서는 줄을 끊지 않는다
function evenLines(lines, per) {
  if (lines.length !== 2) return lines;
  const words = lines.join(" ").split(" ");
  let best = lines, low = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(" "), b = words.slice(i).join(" "), cost = Math.max(a.length, b.length) - (/[,，]$/.test(a) ? 5 : 0) + (LEANS_ON.test(a) ? 8 : 0);
    if (Math.max(a.length, b.length) <= per && cost < low) { low = cost; best = [a, b]; }
  }
  return best;
}
// 긴 글을 자막처럼 나눈다: 어절을 끊지 않고 한 줄에 per자까지, 한 번에 rows줄까지. 문장이 끝나면 다음 자막으로 넘긴다
function subPages(text, per = 16, rows = 2) {
  const pages = [];
  for (const s of sentences(text)) {
    const lines = [];
    let line = "";
    for (const w of s.split(" ")) {
      if (line && `${line} ${w}`.length > per) { lines.push(line); line = w; } else line = line ? `${line} ${w}` : w;
    }
    if (line) lines.push(line);
    for (let i = 0; i < lines.length; i += rows) pages.push(evenLines(lines.slice(i, i + rows), per));
  }
  return pages;
}

const linesOf = (text, per = 14) => subPages(text, per, 99).flat();                 // 한마디처럼 짧은 말은 한 번에 다 보여 준다
const readSec = (lines) => Math.max(2, lines.join("").length / 8 + 0.7);            // 자막 한 장을 읽는 시간
// 관람객 영상의 자막: 목소리가 있으면 그 말을, 없으면 적은 글을 차례로. 5초 영상이 되풀이되는 동안에도 글은 이어진다
const toldText = (g) => g.story || [g.doing, g.holding].filter(Boolean).join(", ");
function toldSubs(g, per = 16) {
  if (g.say) return { subs: [[0, 999, linesOf(g.say, Math.min(per, 14))]] };
  let t = 0;
  const subs = subPages(toldText(g), per).map((p) => { const a = t; t += readSec(p); return [a, t, p]; });
  return { subs, span: t };
}

// 완성된 내 영상 한 장. 목소리가 있으면 소리 없이 먼저 돌고, 가운데 단추를 누르면 처음부터 소리를 켜고 튼다
const clipHTML = (url, say, cls = "") => `<video${cls ? ` class="${cls}"` : ""} src="${esc(url)}" poster="${esc(stillOf(url))}" muted autoplay loop playsinline controls></video><span class="ai">AI 재현</span>
  ${say ? `<span class="subs">${linesHTML(linesOf(say))}</span><button class="hear big" type="button" data-hear>${ICON.sound}소리 켜고 보기</button>` : ""}`;
addEventListener("click", (e) => {
  const b = e.target.closest("[data-hear]"), v = b && b.parentElement.querySelector("video");
  if (!v) return;
  v.muted = false; v.currentTime = 0; b.hidden = true;
  v.play().catch(() => { v.muted = true; b.hidden = false; });
});
addEventListener("volumechange", (e) => { const b = e.target.parentElement && e.target.parentElement.querySelector("[data-hear]"); if (b) b.hidden = !e.target.muted; }, true);     // 영상의 소리 단추로 켜고 꺼도 따라간다

// 화면 안에 소리 없는 미리보기를 붙이거나 뗀다. 한 번에 필요한 것만 내려받는다
function attachClip(frame, src, { loop = true, onEnd, fallback } = {}) {
  let v = frame.querySelector("video");
  if (v) { v.play().catch(() => {}); return v; }
  v = document.createElement("video");
  v.muted = true; v.defaultMuted = true; v.playsInline = true; v.loop = loop; v.preload = "auto";
  v.setAttribute("muted", ""); v.setAttribute("playsinline", "");
  v.setAttribute("aria-hidden", "true"); v.tabIndex = -1;
  v.addEventListener("playing", () => v.classList.add("in"), { once: true });
  if (onEnd) v.addEventListener("ended", onEnd);
  if (fallback) v.addEventListener("error", () => { if (v.getAttribute("src") !== fallback) { v.src = fallback; v.play().catch(() => {}); } });
  v.src = src;
  frame.querySelector("img").after(v);
  v.play().catch(() => {});   // 절전 모드 등으로 막히면 첫 장면 그림이 그대로 보인다
  return v;
}
function detachClip(frame) {
  const v = frame.querySelector("video");
  if (!v) return;
  v.pause(); v.removeAttribute("src"); v.load(); v.remove();
}

/* ---------------- 뒤로 가기로 닫히는 층 ---------------- */
// 휴대폰의 뒤로 가기를 누르면 페이지를 떠나지 않고 열린 화면부터 하나씩 닫힌다
const layers = [];
function openLayer(state, onPop) {
  layers.push(onPop);
  history.pushState(state, "");
}
const closeLayer = () => history.back();
addEventListener("popstate", (e) => {
  const top = layers[layers.length - 1];
  if (top && top(e.state) !== "keep") layers.pop();
});

/* ---------------- 이어 보기: 화면과 종이 ---------------- */
// items: [{ video, still, sound, voice, subs, span, html, count, turn, nextLabel, onNext }]
// 휴대폰은 위에 영상, 아래에 종이. 컴퓨터는 왼쪽 영상, 오른쪽 종이
const Viewer = (() => {
  let dlg, items = [], at = 0, opts = {}, raf = 0, muted = false, blocked = false, laps = 0, seen = 0, locked = false;
  const q = (s) => dlg.querySelector(s);
  function build() {
    dlg = document.createElement("dialog");
    dlg.className = "viewer";
    dlg.setAttribute("aria-label", "이어 보기");
    dlg.innerHTML = `<div class="v-screen">
        <div class="v-frame"><video class="v-video" playsinline preload="auto"></video><span class="ai">AI 재현</span><div class="subs" aria-live="off"></div>
          <button class="v-state" type="button" data-v="toggle" aria-label="재생 또는 멈춤"></button>
          <button class="hear big" type="button" data-v="sound" hidden>${ICON.sound}소리 켜고 보기</button></div>
        <button class="round v-close" type="button" data-v="close" aria-label="닫기">${ICON.close}</button>
        <button class="round v-sound" type="button" data-v="sound"></button>
        <button class="round v-prev" type="button" data-v="prev" aria-label="이전">${ICON.prev}</button>
        <button class="round v-next" type="button" data-v="next" aria-label="다음">${ICON.next}</button>
      </div>
      <div class="v-paper"><div class="v-seg" aria-hidden="true"></div><button class="v-more" type="button" data-v="more"></button><div class="v-text" tabindex="-1"></div>
        <div class="v-nav"><button class="btn line" type="button" data-v="prev">이전</button><button class="btn ink" type="button" data-v="next"></button></div></div>`;
    document.body.append(dlg);
    const video = q("video");
    dlg.addEventListener("click", (e) => {
      const b = e.target.closest("[data-v]");
      if (!b) return;
      const a = b.dataset.v;
      if (a === "close") closeLayer();
      if (a === "prev") go(at - 1);
      if (a === "next") next();
      if (a === "toggle") { if (video.paused) play(); else video.pause(); }
      if (a === "sound") {
        const again = muted && (blocked || video.ended || items[at].voice);       // 짧은 말을 놓치지 않게, 소리를 켜면 처음부터 다시 튼다
        muted = !muted; blocked = false; video.muted = muted;
        if (again) { video.currentTime = 0; play(); }
        paintSound();
      }
      if (a === "more") unfold(!dlg.classList.contains("more"));
    });
    dlg.addEventListener("cancel", (e) => { e.preventDefault(); closeLayer(); });
    dlg.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") go(at - 1);
    });
    dlg.addEventListener("toggle", (e) => { if (e.target.tagName === "DETAILS" && e.target.open && !dlg.classList.contains("more")) unfold(true); }, true);   // 출처를 열면 종이도 펼친다
    let x0 = null, y0 = 0;                      // 영상을 옆으로 밀어 넘기기
    q(".v-screen").addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    q(".v-screen").addEventListener("touchend", (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) { if (dx < 0) next(); else go(at - 1); }
    });
    const mark = () => { const b = q(".v-state"); b.classList.toggle("paused", video.paused); b.innerHTML = video.paused ? ICON.play : ""; };
    ["play", "pause", "ended", "loadstart"].forEach((n) => video.addEventListener(n, mark));
    ["play", "seeked"].forEach((n) => video.addEventListener(n, tick));
    video.addEventListener("ended", () => q(".v-next").classList.add("hint"));   // 다 본 뒤에는 다음 단추가 밝아진다
  }
  function play() {
    const video = q("video");
    video.play().catch((e) => {                 // 소리 있는 자동 재생이 막히면 소리 없이 틀고, 소리 켜기를 글로 보여 준다
      if (!e || e.name !== "NotAllowedError" || video.muted) return;
      muted = blocked = video.muted = true;
      paintSound();
      video.play().catch(() => {});
    });
  }
  function tick() {                             // 자막을 말하는 시각에 맞춰 띄운다
    cancelAnimationFrame(raf);
    const video = q("video"), box = q(".subs"), { subs = [], span = 0 } = items[at];
    let last = null;
    const step = () => {
      if (video.currentTime < seen - 0.5) laps += 1;           // 짧은 영상이 되풀이되어도 자막은 이어 간다
      seen = video.currentTime;
      const t = span ? (laps * (video.duration || 0) + seen) % span : seen, cur = subs.find(([a, b]) => t >= a && t <= b) || null;
      if (cur !== last) { last = cur; box.innerHTML = cur ? linesHTML(cur[2]) : ""; }
      if (!video.paused && !video.ended && dlg.open) raf = requestAnimationFrame(step);
    };
    step();
  }
  function unfold(on) {                         // 휴대폰에서는 종이를 접어 두고, 넘치는 글만 펼쳐 읽는다
    const t = q(".v-text"), b = q(".v-more");
    dlg.classList.toggle("more", on);
    t.style.maxHeight = "";
    if (!on) t.scrollTop = 0;
    const over = t.scrollHeight - t.clientHeight;
    if (!on && over > 0 && over <= 48 && !wide.matches) t.style.maxHeight = "none";   // 조금 넘치면 접지 않고 다 보여 준다
    const long = on || over > 48;
    dlg.classList.toggle("long", long);
    b.innerHTML = on ? `접기${ICON.down}` : `더 읽기${ICON.up}`;
  }
  function paintSound() {
    const b = q(".v-sound");
    b.hidden = !items[at].sound;
    b.innerHTML = `${muted ? ICON.mute : ICON.sound}${blocked ? "<span>소리 켜기</span>" : ""}`;
    b.classList.toggle("spell", blocked);
    b.setAttribute("aria-label", muted ? "소리 켜기" : "소리 끄기");
    q(".v-frame .hear").hidden = !(items[at].voice && muted);          // 말하는 영상인데 소리가 꺼져 있으면 한가운데에 알린다
  }
  function paint() {
    const it = items[at], video = q("video");
    laps = seen = 0;
    q(".subs").innerHTML = "";
    q(".subs").classList.toggle("top", !!it.subsTop);      // 화면 아래 글씨(칠판)를 가리지 않게
    video.poster = it.still;
    video.style.objectPosition = `50% ${it.focus ?? 12}%`;
    video.loop = !it.sound;
    video.muted = it.sound ? muted : true;
    video.src = it.video;
    q(".v-next").classList.remove("hint");
    play();
    q(".v-seg").innerHTML = it.count ? Array.from({ length: it.count[1] }, (_, i) => `<i class="${i < it.count[0] ? "on" : ""}"></i>`).join("") : "";
    q(".v-text").innerHTML = it.html;
    unfold(false);
    dlg.querySelectorAll('[data-v="prev"]').forEach((b) => { b.disabled = at === 0; });
    q(".v-nav .ink").textContent = it.nextLabel || (at < items.length - 1 ? "다음" : "처음으로");
    dlg.classList.toggle("turn", !!it.turn);     // 사람이 바뀌는 자리에서는 휴대폰에서도 단추를 보여 준다
    paintSound();
    if (opts.onChange) opts.onChange(at);
  }
  function go(i) { if (i < 0 || i >= items.length) return; at = i; paint(); }
  function next() {
    if (items[at].onNext) return items[at].onNext();
    go(at < items.length - 1 ? at + 1 : 0);
  }
  function shut() {
    cancelAnimationFrame(raf);
    const video = q("video");
    video.pause(); video.removeAttribute("src"); video.load();
    const y = scrollY;
    dlg.close();
    scrollTo({ top: y, behavior: "instant" });   // 닫을 때 누르던 단추로 화면이 밀리지 않게
    if (locked) document.documentElement.classList.remove("lock");            // 아래에 적는 종이가 열려 있으면 그대로 잠가 둔다
    if (opts.onClose) opts.onClose(at);
  }
  return {
    open(list, start = 0, options = {}) {
      if (!dlg) build();
      items = list; opts = options; at = start;
      if (!dlg.open) {
        dlg.showModal();
        locked = !document.documentElement.classList.contains("lock");
        document.documentElement.classList.add("lock");
        openLayer({ viewer: 1 }, shut);
      }
      paint();
    },
    get root() { return dlg; },
  };
})();

// 소설 속 인물의 장면들 (화면마다 원문과 장면 요약을 구분해 적는다)
function scenePaper(w, s) {
  return `<p class="p-who">${esc(firstYear(w))} ${esc(w.work)} ${s.who ? esc(s.who) : `${esc(w.person)}, ${esc(w.ages ? ageName(w.ages[0].n) : w.personAge)}`}</p>
    <h2 class="p-when"><b>${esc(s.when)}</b> ${esc(s.where)}</h2>
    <div class="p-text${s.kind === "장면 요약" ? " sum" : ""}">${s.text.map((t, i) => `<p>${i ? "" : `<span class="tag">${esc(s.kind)}</span> `}${t.head ? `<b>${esc(t.head)}</b> ` : ""}${esc(t.text)}</p>`).join("")}</div>
    ${s.ex ? `<div class="p-ex"><p><span class="tag">${esc(s.ex.label)}</span> ${esc(s.ex.text)}</p><p class="src">${esc(s.ex.src)}</p></div>` : ""}
    ${s.cond ? `<div class="p-cond"><p><span class="tag">그 당시 시대상</span> ${esc(s.cond)}</p></div>` : ""}
    <details class="p-more"><summary>출처</summary>
      ${s.cond ? `<p class="src">그 당시 시대상: ${esc(s.csrc)}</p>` : ""}
      <p class="src">${esc(s.foot)}${s.basis ? `. 확인: ${esc(s.basis)}` : ""}</p><p class="src">${esc(s.note)}</p></details>`;
}
function openPerson(works, scenes, id, { onRecord } = {}) {
  const list = works.filter((w) => scenes[w.id]);
  const items = list.flatMap((w, wi) => scenes[w.id].map((s, i, all) => {
    const last = i === all.length - 1, after = list[wi + 1];
    return { video: mediaURL(s.video), still: s.still, focus: s.focus, subsTop: s.subsTop, turn: last, sound: true, subs: s.subs, count: [i + 1, all.length], html: scenePaper(w, s),
      nextLabel: !last ? "다음 장면" : after ? `다음 사람, ${after.person}` : "나의 하루도 기록하기", onNext: last && !after ? onRecord : null };
  }));
  const start = list.slice(0, list.findIndex((w) => w.id === id)).reduce((n, w) => n + scenes[w.id].length, 0);
  Viewer.open(items, start);
}

// 관람객의 하루: 적은 장면과, 가장 가까운 소설 속 하루
const pairHTML = (l) => `<p class="p-kind">가장 가까운 소설 속 하루</p>
  <p class="p-who">${esc(l.year)} ${esc(l.book)} ${esc(l.person)}, ${esc(l.ageText)}</p>
  <div class="p-text"><p>${esc(l.quote)}</p></div><p class="src">원문: ${esc(l.src)}</p>`;
const toldHTML = (g) => (g.story ? `<p class="p-story">${esc(g.story)}</p>` : g.doing || g.holding ? `<p class="p-day">${esc([g.doing, g.holding].filter(Boolean).join(", "))}</p>` : "");   // 직접 적은 글이 있으면 그대로 보여 준다
const visitorItem = (g, l, more = {}) => ({ video: g.video_url, still: stillOf(g.video_url), sound: !!g.say, voice: !!g.say, ...toldSubs(g), html: visitorPaper(g, l), nextLabel: "다음 사람", ...more });
function visitorPaper(g, l) {
  return `<p class="p-who">2026 ${g.mine && !nameOf(g) ? "나의 하루" : esc(whose(g))}${g.dry_run ? " (시험 영상)" : ""}</p>
    <h2 class="p-when"><b>${esc(clock(g.day_time))}</b> ${esc(g.place)}</h2>
    ${toldHTML(g)}
    ${l ? pairHTML(l) : ""}
    <p class="src">영상은 관람객이 적은 문장으로 만든 AI 재현이며, 실제 인물이 아닙니다.</p>
    <p><button class="link" type="button" data-share="${esc(g.id)}">이 하루의 주소 보내기</button> <span class="src" role="status"></span></p>`;
}
addEventListener("click", (e) => {
  const b = e.target.closest("[data-share]");
  if (b) shareLink(dayLink(b.dataset.share), "2026년 나의 하루", b.nextElementSibling);
});
