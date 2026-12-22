// 상영관(전시장 TV): 여섯 사람의 하루 -> 참여 안내 -> 관람객의 하루들을 되풀이해 튼다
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
    if (!API_BASE) return;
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
  const lap = () => [...films.flatMap((w, i) => [{ film: w }, ...(i % 2 ? [{ invite: true }] : [])]), ...visitors.slice(0, LOOP).reverse().map((x) => ({ visitor: x }))];
  // 관람객 영상은 한 번만 내려받아 저장해 두고 다시 돌 때는 저장본을 튼다 (Supabase 전송량 절약)
  const blobs = new Map();
  async function local(url) {
    if (blobs.has(url)) return blobs.get(url);
    try {
      const c = await caches.open("visitor-clips-v1");
      let r = await c.match(url);
      if (!r) { const got = await fetch(url, { mode: "cors" }); if (!got.ok) throw 0; await c.put(url, got.clone()); r = got; }
      const u = URL.createObjectURL(await r.blob());
      blobs.set(url, u);
      return u;
    } catch (e) { return url; }
  }
  function invite() {
    v.pause(); v.removeAttribute("src"); v.load();
    between.innerHTML = `<div><h2>그렇다면 나의 하루는?</h2><p>휴대폰 카메라로 QR을 찍으면 다른 관람객의 하루를 보고, 나의 하루도 기록할 수 있습니다.</p>
      <p class="count">${visitors.length ? `지금까지 ${visitors.length}명이 하루를 남겼습니다.` : "첫 번째 하루를 기다리고 있습니다."}</p></div>${qrSVG(joinURL())}`;
    between.hidden = false; stage.hidden = true;
  }
  async function next() {
    const me = ++turn;
    clearTimeout(timer);
    if (!queue.length) { await sync(false); if (me !== turn) return; queue = lap(); }
    const it = fresh.shift() || queue.shift();
    if (it.invite) { invite(); timer = setTimeout(next, INVITE_SEC * 1000); return; }
    const src = it.visitor ? await local(it.visitor.video_url) : mediaURL(it.film.video);
    if (me !== turn) return;
    between.hidden = true; stage.hidden = false;
    stage.classList.toggle("visitor", !!it.visitor);
    side.hidden = $("p-ai").hidden = !it.visitor;
    if (it.visitor) {
      const g = it.visitor, l = lines.find((x) => x.id === g.line_id);
      side.innerHTML = `<p class="p-who">2026 관람객의 하루</p><h2 class="p-when"><b>${esc(clock(g.day_time))}</b> ${esc(g.place)}</h2>
        ${g.doing ? `<p class="p-day">${esc(g.doing)}</p>` : ""}${l ? pairHTML(l) : ""}<div class="join">${qrSVG(joinURL())}<p><b>나의 하루도 기록하기</b>휴대폰 카메라로 찍어 주세요</p></div>`;
    }
    v.dataset.left = it.visitor ? "1" : "0";      // 짧은 관람객 영상은 두 번 보여 준다
    v.src = src;
    v.play().catch(() => {});
  }
  v.addEventListener("ended", () => { if (v.dataset.left === "1") { v.dataset.left = "0"; v.currentTime = 0; v.play().catch(() => {}); } else next(); });
  v.addEventListener("error", () => { if (v.getAttribute("src")) timer = setTimeout(next, 1500); });
  const begin = () => {
    $("overlay").hidden = true;
    document.documentElement.requestFullscreen?.().catch(() => {});
    navigator.wakeLock?.request("screen").catch(() => {});
    queue = lap(); next();
    setInterval(() => sync(false), 45000);
  };
  $("start").onclick = begin;
  $("fs").onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.());
  $("skip").onclick = next;
  const names = () => { $("list").textContent = `${films.map((w) => `${firstYear(w)} ${w.person}`).join(", ")}${visitors.length ? `, 그리고 관람객 ${Math.min(LOOP, visitors.length)}명의 하루` : ""}`; };
  names(); $("start").hidden = false;
  await sync(true);
  names();
})();
