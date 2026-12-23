// 상영관(전시장 TV): 여는 화면 -> 여섯 사람의 하루(사이에 참여 안내) -> 전시정리와 결말 -> 관람객의 하루들을 되풀이해 튼다
// 새로 등록된 관람객 영상은 지금 나오는 영상이 끝나면 바로 한 번 먼저 튼다
const joinURL = (code = entryCode()) => { const u = new URL("today.html", location.href); u.search = code ? `?code=${encodeURIComponent(code)}` : ""; u.hash = ""; return u.href; };
function qrSVG(text) {
  const q = qrcode(0, "M");
  q.addData(text); q.make();
  return `<div class="qr">${q.createSvgTag({ cellSize: 4, margin: 12, scalable: true })}</div>`;
}
(async function () {
  takeCode();                                    // play.html?code=입장코드 로 한 번 열어 두면 QR에 코드가 들어간다
  let data, lines;
  try { const [a, b] = await Promise.all([loadData(), loadJSON("data/days.json")]); data = a; lines = b.lines; } catch (e) { $("list").textContent = "전시 영상을 불러오지 못했습니다. 새로고침해 주세요."; return; }
  const films = data.works.filter((w) => w.video), LOOP = 12, INVITE_SEC = 12;   // 한 바퀴에 붙이는 관람객 영상 수, 참여 안내를 보여 주는 시간
  const v = $("v"), stage = $("stage"), side = $("side"), between = $("between");
  let visitors = [], queue = [], fresh = [], turn = 0, timer = 0;
  const shown = new Set();
  async function sync(first) {
    if (!API_BASE && (first || !(await checkDoor(data.exhibition)))) return;      // 틀어 둔 사이에 관람객 영상이 켜지면 이어서 받는다
    try {
      const g = await (first ? apiAwake("/gallery") : api("/gallery"));
      if (!Array.isArray(g)) return;
      if (first) g.forEach((x) => shown.add(x.id));
      else g.filter((x) => !shown.has(x.id)).reverse().forEach((x) => { shown.add(x.id); fresh.push({ visitor: x }); });
      visitors = g;
      const alive = new Set(g.map((x) => x.id)), keep = (it) => !it.visitor || alive.has(it.visitor.id);   // 지우거나 공개를 끈 영상은 대기 목록에서도 뺀다
      queue = queue.filter(keep); fresh = fresh.filter(keep);
    } catch (e) { /* 서버가 쉬는 중이면 전시 영상만 튼다 */ }
  }
  const ends = data.exhibition, part = (url) => (url ? [{ clip: mediaURL(url) }] : []);      // 여는 화면과 닫는 화면 (닫는 화면 끝에 QR이 있다)
  const lap = () => [...part(ends.openVideo), ...films.flatMap((w, i) => [{ film: w }, ...(i % 2 && i < films.length - 1 ? [{ invite: true }] : [])]), ...part(ends.closeVideo), ...visitors.slice(0, LOOP).reverse().map((x) => ({ visitor: x }))];
  // 영상은 한 번만 내려받아 저장해 두고 다시 돌 때는 저장본을 튼다 (전송량 절약, 전시장 인터넷이 느려도 끊기지 않게)
  const KEEP_AS = "exhibit-clips-v2", blobs = new Map();
  const urlOf = (it) => (!it || it.invite ? null : it.clip ? it.clip : it.visitor ? it.visitor.video_url : mediaURL(it.film.video));
  function local(url) {
    if (!blobs.has(url)) blobs.set(url, (async () => {
      try {
        const c = await caches.open(KEEP_AS);
        let r = await c.match(url);
        if (!r) { r = await fetch(url, { mode: "cors" }); if (!r.ok) throw 0; await c.put(url, r.clone()); }
        return URL.createObjectURL(await r.blob());
      } catch (e) { blobs.delete(url); return url; }
    })());
    return blobs.get(url);
  }
  async function tidy() {                        // 더 틀지 않는 영상, 지웠거나 공개를 끈 영상의 저장본을 버린다
    const need = new Set([...part(ends.openVideo), ...part(ends.closeVideo), ...films.map((w) => ({ film: w })), ...queue, ...fresh].map(urlOf).filter(Boolean));
    for (const [u, p] of [...blobs]) if (!need.has(u)) { blobs.delete(u); p.then((x) => x.startsWith("blob:") && URL.revokeObjectURL(x)); }
    try {
      const c = await caches.open(KEEP_AS), full = new Set([...need].map((u) => new URL(u, location.href).href));
      for (const r of await c.keys()) if (!full.has(r.url)) await c.delete(r);
      await caches.delete("visitor-clips-v1");
    } catch (e) { /* 저장소를 못 쓰면 그때그때 내려받는다 */ }
  }
  function invite() {
    v.pause(); v.removeAttribute("src"); v.load();
    between.innerHTML = `<div><h2>그렇다면 나의 하루는?</h2><p>${API_BASE ? "휴대폰 카메라로 QR을 찍으면 다른 사람의 하루를 보고, 나의 하루도 기록할 수 있습니다." : "휴대폰 카메라로 QR을 찍어 나의 하루를 적으면, 가장 가까운 소설 속 하루를 원문 카드로 드립니다."}</p>
      ${visitors.length ? `<p class="count">지금까지 ${visitors.length}명이 하루를 남겼습니다.</p>` : ""}</div>${qrSVG(joinURL())}`;
    between.hidden = false; stage.hidden = true;
  }
  // 무한 반복: 한 편이 끝나거나, 틀지 못하거나, 화면이 멎어도 다음 편으로 넘어간다. 사람이 끌 때까지 멈추지 않는다
  let moved = Date.now(), lastT = -1;
  const next = () => { moved = Date.now(); step().catch(() => { clearTimeout(timer); timer = setTimeout(next, 3000); }); };
  setInterval(() => {
    if ($("overlay").hidden !== true) return;
    if (v.currentTime !== lastT) { lastT = v.currentTime; moved = Date.now(); }
    const still = Date.now() - moved;
    if (still > 8000 && !stage.hidden && v.paused && !v.ended) v.play().catch(() => {});       // 잠깐 멈춘 것이면 이어서 튼다
    if (still > 45000) next();                                                                  // 45초 동안 아무것도 움직이지 않으면 다음 편으로
  }, 4000);
  const soonish = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(r, ms))]);          // 서버가 느려도 상영은 기다리지 않는다
  async function step() {
    const me = ++turn;
    clearTimeout(timer);
    if (!queue.length) { await soonish(sync(false), 3000); if (me !== turn) return; queue = lap(); tidy(); }
    const it = fresh.shift() || queue.shift();
    if (it.invite) { invite(); timer = setTimeout(next, INVITE_SEC * 1000); return; }
    const src = await local(urlOf(it));
    if (me !== turn) return;
    between.hidden = true; stage.hidden = false;
    stage.classList.toggle("visitor", !!it.visitor);
    side.hidden = $("p-ai").hidden = !it.visitor;
    if (it.visitor) {
      const g = it.visitor, l = lines.find((x) => x.id === g.line_id);
      side.innerHTML = `<div><p class="p-who">2026 ${esc(whose(g))}</p><h2 class="p-when"><b>${esc(clock(g.day_time))}</b> ${esc(g.place)}</h2>
        ${toldHTML(g)}${l ? pairHTML(l) : ""}<div class="join">${qrSVG(joinURL())}<p><b>나의 하루도 기록하기</b>휴대폰 카메라로 찍어 주세요</p></div></div>`;
      const box = side.firstElementChild, room = side.clientHeight * 0.9;             // 글이 길면 종이에 들어올 만큼 줄인다
      if (box.offsetHeight > room) box.style.zoom = room / box.offsetHeight;
    }
    $("p-subs").innerHTML = it.visitor && it.visitor.say ? linesHTML(linesOf(it.visitor.say)) : "";
    v.dataset.left = it.visitor ? String(Math.min(4, Math.max(2, Math.ceil((toldText(it.visitor).length / 9 + 4) / 5))) - 1) : "0";      // 짧은 관람객 영상은 두 번, 적은 글이 길면 옆의 글을 다 읽을 만큼 네 번까지
    v.src = src;
    v.play().catch(() => {});
    const soon = fresh[0] || queue.find((x) => !x.invite);     // 다음 영상을 미리 받아 둔다
    if (soon) local(urlOf(soon));
  }
  v.addEventListener("ended", () => { const n = Number(v.dataset.left); if (n > 0) { v.dataset.left = String(n - 1); v.currentTime = 0; v.play().catch(() => {}); } else next(); });
  v.addEventListener("error", () => { if (v.getAttribute("src")) clearTimeout(timer), timer = setTimeout(next, 1500); });
  const awake = () => navigator.wakeLock?.request("screen").catch(() => {});     // 화면이 꺼지지 않게 한다
  const begin = async () => {
    $("start").disabled = true; $("start").textContent = "영상을 불러오는 중입니다";
    document.documentElement.requestFullscreen?.().catch(() => {});
    awake();
    document.addEventListener("visibilitychange", () => { if (!document.hidden) awake(); });
    const head = lap()[0];
    if (head) await local(urlOf(head));
    $("overlay").hidden = true;
    document.body.classList.add("on");
    queue = lap(); next();
    setInterval(() => sync(false), 45000);
  };
  let rest = 0;                                  // 마우스를 움직일 때만 단추와 화살표를 보여 준다
  ["mousemove", "touchstart", "keydown"].forEach((n) => addEventListener(n, () => { document.body.classList.add("awake"); clearTimeout(rest); rest = setTimeout(() => document.body.classList.remove("awake"), 2500); }, { passive: true }));
  $("start").onclick = begin;
  $("fs").onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.());
  $("skip").onclick = next;
  const names = () => { $("list").textContent = `${films.map((w) => `${firstYear(w)} ${w.person}`).join(", ")}${visitors.length ? `, 그리고 관람객 ${Math.min(LOOP, visitors.length)}명의 하루` : ""}`; };
  names(); $("start").hidden = false; $("help-days").hidden = !API_BASE;
  if (films[0]) local(urlOf(lap()[0]));
  await sync(true);
  names();
})();
