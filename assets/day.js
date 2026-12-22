// 관람객 한 사람의 영상 페이지. 주소를 아는 사람은 누구나 보고, 만든 휴대폰에서만 공개를 바꾸거나 지울 수 있다
let stopPoll = null;
async function renderDay() {
  if (stopPoll) { stopPoll(); stopPoll = null; }
  const root = $("day"), id = decodeURIComponent(location.hash.slice(1));
  const say = (h, p) => { root.innerHTML = `<div class="d-paper only"><h1 class="p-when">${esc(h)}</h1><p class="hint">${esc(p)}</p><div class="r-actions"><a class="btn ink" href="today.html">오늘의 하루들 보기</a></div></div>`; };
  let data, lines;
  try { const [a, b] = await Promise.all([loadData(), loadJSON("data/days.json")]); data = a; lines = b.lines; } catch (e) { return say("전시 내용을 불러오지 못했습니다", "잠시 뒤 새로고침해 주세요."); }
  if (!id || !API_BASE) return say("영상 주소가 맞지 않습니다", "오늘의 하루들에서 영상을 골라 주세요.");
  root.innerHTML = '<div class="d-paper only"><p class="hint" role="status">영상을 불러오는 중입니다. 서버가 쉬고 있었다면 1분쯤 걸립니다.</p></div>';
  let d;
  try { d = await apiAwake(`/day/${encodeURIComponent(id)}`); }
  catch (e) { return e.status === 404 ? say("이 영상은 볼 수 없습니다", "지워졌거나 주소가 맞지 않습니다.") : say("영상을 불러오지 못했습니다", "잠시 뒤 새로고침해 주세요."); }
  if (BUSY.includes(d.status)) await loadSeats();
  const rec = myRecord(d.id), l = lines.find((x) => x.id === d.line_id), w = l && data.works.find((x) => x.id === l.work);
  document.title = `${clock(d.day_time)} ${d.place} | 오늘의 하루들`;
  root.innerHTML = `<div class="d-screen" id="d-screen" hidden></div>
    <div class="d-paper"><div class="d-track" id="d-track" hidden></div>
      <p class="p-who">2026 ${rec ? "나의 하루" : "관람객의 하루"}${d.dry_run ? " (시험 영상)" : ""}</p>
      <h1 class="p-when"><b>${esc(clock(d.day_time))}</b> ${esc(d.place)}</h1>
      ${d.doing || d.holding ? `<p class="p-day">${esc([d.doing, d.holding].filter(Boolean).join(", "))}</p>` : ""}
      ${rec && rec.worry ? `<p class="hint">마음에 걸린 일: ${esc(rec.worry)} (다른 사람에게는 보이지 않습니다)</p>` : ""}
      ${l ? pairHTML(l) : ""}
      <div class="r-actions" id="d-actions" hidden>${rec ? "" : '<a class="btn ink full" href="today.html#write">나의 하루도 기록하기</a>'}
        <button class="btn ${rec ? "ink" : "line"}" type="button" id="do-share">주소 보내기</button><a class="btn line" id="do-save" href="#">영상 저장</a></div>
      <p class="hint" id="share-note" role="status"></p>
      ${w && w.video ? `<p><a class="link" href="index.html#${esc(w.id)}">${esc(l.person)}의 하루 보기</a></p>` : ""}
      ${rec ? `<div class="owner"><label><input type="checkbox" id="own-public"${d.public ? " checked" : ""}> 오늘의 하루들과 전시장 화면에 공개</label>
        <button class="link" type="button" id="own-remove">이 영상 지우기</button><p class="hint" id="own-note" role="status"></p></div>` : ""}
      <p class="src">영상은 적은 문장으로 만든 AI 재현이며, 실제 인물이 아닙니다.</p></div>`;
  const draw = (v) => {
    const done = v.status === "done" && v.video_url;
    $("d-screen").hidden = !done; $("d-track").hidden = done; $("d-actions").hidden = !done;
    root.classList.toggle("wait", !done);
    if (!done) { $("d-track").innerHTML = trackHTML(v); return; }
    $("d-screen").innerHTML = `<div class="v-frame"><video class="v-video" src="${esc(v.video_url)}" poster="${esc(stillOf(v.video_url))}" muted autoplay loop playsinline controls></video><span class="ai">AI 재현</span></div>`;
    $("do-save").href = saveURL(v.video_url);
  };
  draw(d);
  if (BUSY.includes(d.status)) stopPoll = pollStatus(d.id, draw);
  $("do-share").onclick = () => shareLink(dayLink(d.id), "2026년 나의 하루", $("share-note"));
  if (!rec) return;
  const note = $("own-note"), box = $("own-public"), del = $("own-remove");
  box.onchange = async () => {
    box.disabled = true;
    try {
      const r = await api(`/day/${d.id}/public`, { device_id: deviceId(), public: box.checked });
      patchMine(d.id, { public: r.public });
      note.textContent = r.public ? "오늘의 하루들과 전시장 화면에 공개했습니다." : "공개를 껐습니다. 이 주소를 아는 사람만 볼 수 있습니다.";
    } catch (e) { box.checked = !box.checked; note.textContent = "바꾸지 못했습니다. 잠시 뒤 다시 해 보세요."; }
    box.disabled = false;
  };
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
      say("영상을 지웠습니다", "영상과 적은 문장을 서버에서 지웠습니다.");
    } catch (e) {
      del.disabled = false;
      note.textContent = e.status === 409 ? "지금 만드는 중이라 지울 수 없습니다. 완성된 뒤 지워 주세요." : "지우지 못했습니다. 잠시 뒤 다시 해 보세요.";
    }
  };
}
addEventListener("hashchange", () => { renderDay(); scrollTo(0, 0); });
renderDay();
