// 전시 메인: 나이로 만나는 소설 속 사람들, 관람객의 하루, 기획자의 하루
(async function () {
  let data, scenes;
  try { [data, scenes] = await Promise.all([loadData(), loadJSON("data/scenes.json")]); }
  catch (e) { $("people").innerHTML = "<li>전시 내용을 불러오지 못했습니다. 잠시 뒤 새로고침해 주세요.</li>"; return; }
  const works = data.works, cast = works.filter((w) => scenes[w.id]), others = works.filter((w) => w.person && !scenes[w.id]);
  const ageText = (w) => (w.ages ? w.ages.filter((a) => !a.year).map((a) => ageName(a.n)).join(", ") : w.personAge);      // year가 붙은 나이는 해가 바뀐 뒤의 나이
  let age = store.get("age", null);

  /* ---------- 1934년부터 2023년까지, 그리고 당신 ---------- */
  const people = $("people");
  const cell = (c, k = "") => `<i class="${k}">${c}</i>`;
  people.innerHTML = cast.map((w) => `<li data-id="${esc(w.id)}"><button class="frame" type="button" aria-label="${esc(`${firstYear(w)}년 ${w.person}의 하루 보기`)}">${frameHTML({ still: w.still })}</button>
      <p><b>${esc(firstYear(w))}</b>${esc(w.person)}, ${esc(ageText(w))}${w.condition ? `<span class="era">${esc(w.condition)}</span>` : ""}</p></li>`).join("")
    + `<li class="you"><a class="frame" href="today.html#write"><span class="ms" style="--cols:5" aria-hidden="true">${["", "나", "는", "", ["", "gap"], ["", "gap"], ["", "gap"], ["", "gap"], "에", "", "있", "었", "다", ".", ""].map((c, i) => (Array.isArray(c) ? cell(c[0], `${c[1]}${(i + 1) % 5 ? "" : " e"}`) : cell(c, (i + 1) % 5 ? "" : "e"))).join("")}</span>
      <span class="you-text">나의 하루도 기록하기</span></a><p><b>2026</b><span id="you-age">당신</span><span class="era">당신의 조건</span></p></li>`;
  const open = (id) => openPerson(works, scenes, id, { onRecord: () => { location.href = "today.html#write"; } });
  people.addEventListener("click", (e) => { const li = e.target.closest("li[data-id]"); if (li && e.target.closest(".frame")) open(li.dataset.id); });

  // 넓은 화면: 1934년부터 한 사람씩 차례로 움직이고 당신의 빈 종이에서 멈춘다. 휴대폰: 보이는 사람만 움직인다
  const lis = [...people.children], clipOf = (li) => { const w = cast.find((x) => x.id === li.dataset.id); return w && mediaURL(w.loop); };
  const start = (li, opt) => { const c = clipOf(li); if (c) attachClip(li.firstElementChild, c, opt); li.classList.add("now"); };
  const stop = (li) => { if (clipOf(li)) detachClip(li.firstElementChild); li.classList.remove("now"); };
  let run = -1;
  function parade(i) {
    if (run >= 0) stop(lis[run]);
    run = i;
    people.classList.toggle("running", i < lis.length);
    if (i >= lis.length) { run = -1; return; }
    start(lis[i], { loop: false, onEnd: () => { if (run === i) parade(i + 1); } });
    if (!clipOf(lis[i])) setTimeout(() => { if (run === i) parade(i + 1); }, 2600);
  }
  const still = () => { if (run >= 0) { stop(lis[run]); run = -1; people.classList.remove("running"); } };
  if (!calm.matches) {
    if (wide.matches) {
      setTimeout(() => parade(0), 900);
      lis.forEach((li) => { li.addEventListener("pointerenter", () => { still(); start(li); }); li.addEventListener("pointerleave", () => stop(li)); li.addEventListener("focusin", () => { still(); start(li); }); li.addEventListener("focusout", () => stop(li)); });
    } else if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((es) => es.forEach((e) => (e.intersectionRatio > 0.85 ? start(e.target) : stop(e.target))), { threshold: [0, 0.85, 1] });
      lis.forEach((li) => io.observe(li));
    }
  }

  /* ---------- 당신은 몇 살인가요 ---------- */
  const row = (w) => `<li><b>${esc(firstYear(w))}</b><div><strong>${esc(w.person)}, ${esc(ageText(w))}</strong><span>${esc(w.author)} ${esc(w.work)}, ${esc(w.scene)}</span></div></li>`;
  $("ages").innerHTML = Array.from({ length: 10 }, (_, i) => `<button type="button" data-age="${20 + i}">${20 + i}</button>`).join("");
  $("rest").innerHTML = others.map(row).join("");
  function paintAge(move) {
    document.querySelectorAll("#ages button").forEach((b) => b.setAttribute("aria-pressed", Number(b.dataset.age) === age));
    const on = age >= 20 && age <= 29, r = on ? sameAge(age, works) : { hit: [] };
    const ids = new Set(r.hit.map((h) => h.w.id)), noFilm = others.filter((w) => ids.has(w.id));
    lis.forEach((li) => li.classList.toggle("hit", ids.has(li.dataset.id) || li.classList.contains("you")));
    const film = cast.some((w) => ids.has(w.id)), list = noFilm.map(row).join("");
    people.classList.toggle("picked", film);
    // 영상이 있는 사람이 있으면 그 화면이 먼저 보이게 하고, 글만 있는 사람은 그 아래에 적는다
    $("answer").hidden = !on;
    $("answer").innerHTML = on ? `<p>${esc(r.text)}</p>${list && !film ? `<ul class="roll">${list}</ul>` : ""}` : "";
    $("same").hidden = !(on && film && list);
    $("same").innerHTML = film ? list : "";
    $("you-age").textContent = on ? `당신, ${ageName(age)}` : "당신";
    const first = lis.find((li) => ids.has(li.dataset.id));
    if (move && first && people.scrollWidth > people.clientWidth) people.scrollTo({ left: first.offsetLeft - people.offsetLeft - parseFloat(getComputedStyle(people).paddingLeft), behavior: calm.matches ? "instant" : "smooth" });
  }
  $("ages").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    age = age === Number(b.dataset.age) ? null : Number(b.dataset.age);
    store.set("age", age);                          // 나의 하루를 적을 때 첫 칸에 그대로 쓴다. 서버로 보내지 않는다
    paintAge(true);
  });
  paintAge(false);
  $("all-six").onclick = (e) => { if (!wide.matches) { e.preventDefault(); open(cast[0].id); } };   // 휴대폰에서는 가로 영상 대신 세로 장면을 이어 본다
  $("rest-open").onclick = () => { const r = $("rest"); r.hidden = !r.hidden; $("rest-open").setAttribute("aria-expanded", !r.hidden); };

  /* ---------- 관람객의 하루 ---------- */
  function days(list) {
    $("then-days").hidden = !list.length;
    if (!list.length) return;
    $("then-lead").textContent = `관람객이 적은 하루도 짧은 영상이 되어 전시에 걸립니다. 지금까지 ${list.length}명이 남겼습니다.`;
    $("days").innerHTML = list.slice(0, 8).map((g) => `<li><a class="frame" href="day.html#${esc(g.id)}" aria-label="${esc(`${clock(g.day_time)} ${placeOf(g)}`)}">${frameHTML({ still: stillOf(g.video_url), when: clock(g.day_time) })}</a><p>${esc(placeOf(g))}</p></li>`).join("");
  }
  if (API_BASE) {                                 // 관람객 영상을 켰을 때만
    document.querySelector('.bar-links a[href="today.html"]').textContent = "오늘의 하루들";
    $("then-lead").textContent = "관람객이 적은 하루도 짧은 영상이 되어 전시에 걸립니다.";
    days(store.get("gallery", []));
    apiAwake("/gallery").then((l) => { if (Array.isArray(l)) { store.set("gallery", l.slice(0, 60)); days(l); } }).catch(() => {});
  }

  /* ---------- 기획자의 하루 ---------- */
  try {
    const text = await (await fetch(data.curatorDay.textFile, { cache: "no-cache" })).text();
    $("essay").innerHTML = text.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean).map((p) => `<p>${esc(p)}</p>`).join("");
    if (!wide.matches) { $("essay").classList.add("short"); $("essay-more").hidden = false; $("essay-more").onclick = () => { $("essay").classList.remove("short"); $("essay-more").hidden = true; }; }
  } catch (e) { document.querySelector(".essay").hidden = true; }

  const go = () => { const id = decodeURIComponent(location.hash.slice(1)); if (scenes[id]) { history.replaceState(null, "", location.pathname + location.search); open(id); } };
  go();
  addEventListener("hashchange", go);
})();
