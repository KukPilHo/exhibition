// 나의 하루를 적는 종이: 질문 다섯 개, 원고지, 가장 가까운 하루 찾기, 영상 요청과 진행 상황, 카드 저장

/* ---------------- 가장 가까운 하루 찾기 ---------------- */
// 있던 곳, 마음에 걸린 일, 손에 든 것을 묶음으로 나누는 낱말 목록
const PLACE = {
  이동: { sim: "어딘가로 가는 중", kw: ["버스", "지하철", "전철", "기차", "열차", "택시", "정류장", "전차", "KTX", "ktx", "통학", "출근", "퇴근", "차 안", "차안", "환승"] },
  길: { sim: "길 위에서", kw: ["거리", "산책", "천변", "한강", "공원", "골목", "횡단보도", "걷"], end: ["길"] },
  역: { sim: "사람 많은 역에서", kw: ["터미널", "공항", "대합실", "플랫폼", "승강장"], end: ["역"], not: ["지역", "구역", "영역", "무역", "역할", "번역", "전역"] },
  카페: { sim: "카페에 앉아", kw: ["카페", "커피숍", "스타벅스", "다방", "술집", "호프", "펍", "식당", "포차"] },
  일터: { sim: "일하는 자리에서", kw: ["약국", "가게", "매장", "편의점", "회사", "사무실", "알바", "아르바이트", "카운터", "공장", "병원", "상점", "근무", "일터", "직장", "출근"] },
  학교: { sim: "배우고 가르치는 자리에서", kw: ["학교", "강의실", "교실", "도서관", "학원", "캠퍼스", "과외", "스터디", "열람실", "대학", "수업"] },
  집: { sim: "집에서", kw: ["자취", "기숙사", "고시원", "원룸", "부엌", "거실", "본가", "침대", "하숙"], end: ["집", "방"], not: ["가방", "지방", "책방", "노래방", "PC방", "피시방", "찜질방", "다방", "맛집", "술집", "찻집", "빵집", "국밥집", "고깃집", "횟집", "분식집"] },
  교회: { sim: "기도하는 자리에서", kw: ["교회", "성당", "예배", "법당", "기도"] },
};
const WORRY = {
  가족: { sim: "가족 생각", kw: ["엄마", "어머니", "아빠", "아버지", "부모", "가족", "집안", "동생", "누나", "언니", "오빠", "할머니", "할아버지", "본가", "형이", "형한테", "형과", "우리 형"] },
  돈: { sim: "돈 걱정", kw: ["돈", "월세", "등록금", "생활비", "알바비", "용돈", "빚", "대출", "카드값", "통장", "월급", "장학금", "적금", "비싸", "가난", "이자", "관리비"] },
  일: { sim: "일과 앞날 걱정", kw: ["취업", "진로", "직장", "일자리", "면접", "자소서", "자기소개서", "졸업", "인턴", "회사", "시험", "공채", "합격", "백수", "무직", "미래", "앞날", "퇴사", "이직", "구직"] },
  외로움: { sim: "혼자라는 마음", kw: ["외로", "혼자", "쓸쓸", "고독", "친구", "연락", "보고 싶", "그리워", "그립"] },
  가르침: { sim: "누군가를 가르치는 일", kw: ["가르치", "아이들", "학생들", "과외", "수업 준비", "발표", "조교", "멘토", "후배"] },
  글: { sim: "써야 할 글", kw: ["글", "원고", "과제", "리포트", "레포트", "논문", "소설", "기록", "일기", "마감", "창작"] },
  피곤: { sim: "지친 몸", kw: ["피곤", "지쳐", "지친", "졸려", "졸리", "졸음", "졸기", "잠을", "잠이", "못 잤", "못잤", "힘들", "녹초", "아파", "야근", "밤새"] },
  배고픔: { sim: "끼니 걱정", kw: ["배고", "끼니", "굶", "식비", "밥값", "밥을 못"] },
  결정: { sim: "정해야 할 일", kw: ["결정", "선택", "고민", "포기", "정해야", "갈림길", "어떻게 해야"] },
};
const ITEM = {
  책: { sim: "손에 든 읽을거리", kw: ["잡지", "소설", "교재", "신문", "전공책", "책"] },
  노트: { sim: "손에 든 공책과 펜", kw: ["노트", "공책", "만년필", "연필", "수첩", "다이어리", "아이패드", "태블릿", "펜"] },
  돈: { sim: "손에 쥔 돈", kw: ["동전", "지갑", "카드", "현금", "영수증", "돈"] },
  밥: { sim: "밥 한 그릇", kw: ["밥", "도시락", "김밥", "컵라면", "숟가락", "그릇", "빵", "주먹밥"] },
};
const NUM = ["열두", "한", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉", "열", "열한"];
const nearPart = (a, b) => { const d = Math.abs(PARTS.indexOf(a) - PARTS.indexOf(b)); return d === 1 || d === PARTS.length - 1; };
const stripJosa = (t) => t.replace(/(에서는|에서도|에서|으로|에는|에도|에|로|은|는|이|가|을|를|의|안|앞|근처|쪽)$/, "");
function hits(text, cat) {
  if (!text) return false;
  if (cat.kw.some((k) => text.includes(k) && !(cat.not || []).some((n) => n.includes(k) && text.includes(n)))) return true;
  if (!cat.end) return false;
  return text.split(/[\s,.!?~()]+/).filter(Boolean).some((tok) => {
    if ((cat.not || []).some((n) => tok.includes(n))) return false;
    const base = stripJosa(tok);
    return cat.end.some((e) => base === e || (base.endsWith(e) && base.length <= 6));
  });
}
const pick = (dict, text) => Object.keys(dict).filter((k) => hits(text, dict[k]));
const scrub = (s) => String(s || "").replace(/01[016789][-.\s]?\d{3,4}[-.\s]?\d{4}/g, "(지움)").replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "(지움)").replace(/\s+/g, " ").trim();
const hashStr = (s) => [...s].reduce((h, ch) => (h * 31 + ch.codePointAt(0)) >>> 0, 0);

function matchDay(rec, lines) {
  const hour = hm(rec.time)[0], part = partOf(hour);
  const places = pick(PLACE, rec.place), worries = pick(WORRY, `${rec.worry} ${rec.place} ${rec.doing || ""}`), items = pick(ITEM, rec.hold);
  const scored = lines.map((l) => {
    let s = 0;
    const why = [];
    if (l.time === part) {
      s += 4;
      if (l.hour === hour) { s += 1; why.push(`같은 ${part} ${NUM[hour % 12]} 시`); } else why.push(`같은 ${part === "낮" ? "한낮" : part}`);
    } else if (nearPart(l.time, part)) { s += 1.5; why.push("비슷한 시간대"); }
    const p = l.place.find((c) => places.includes(c));
    if (p) { s += 2; why.push(PLACE[p].sim); }
    const w = l.worry.find((c) => worries.includes(c));
    if (w) { s += 2; why.push(WORRY[w].sim); }
    const it = l.item.find((c) => items.includes(c));
    if (it) { s += 1.5; why.push(ITEM[it].sim); }
    if (rec.age && l.age && rec.age === l.age) { s += 1.5; why.push(`같은 ${l.ageText}`); }
    else if (rec.age >= 20 && rec.age <= 29 && !l.age) { s += 0.5; why.push("같은 20대"); }
    return { l, s, why };
  });
  const best = Math.max(...scored.map((x) => x.s)), top = scored.filter((x) => x.s === best);
  const chosen = top[hashStr(`${rec.date}|${rec.time}|${rec.place}|${rec.doing || ""}|${rec.hold}|${rec.worry}`) % top.length];
  return { line: chosen.l, why: chosen.why.length ? chosen.why : ["오늘과 가장 가까운 시간대"] };
}

/* ---------------- 원고지 ---------------- */
// 적은 말이 들어갈 자리는 빈칸으로 보인다. 숫자는 두 자씩, 문장부호는 줄 앞에 오지 않게 (원고지 쓰는 법)
const noE = (s) => (s.length > 2 ? s.replace(/(에서|에)$/, "") : s);      // 도서관에 -> 도서관
const sentenceLike = (s) => /(다|요|음|함|까)[.!?]?$/.test(s);
function dayParts(r, asking) {
  const P = [], fix = (t) => P.push({ t }), mine = (t, key) => P.push({ t, mine: true, key }), gap = (key, n) => P.push({ gap: n, key });
  const slot = (key, value, n) => (value ? mine(value, key) : gap(key, n));
  if (r.age) { mine(ageSal(r.age), "age"); fix(", "); } else if (asking === "age") { gap("age", 3); fix(" 살, "); }
  if (r.date && r.time) { mine(`${dateKo(r.date)} ${clockKo(r.time)}`, "when"); fix(". "); }
  if (r.place || asking === "place" || asking === "age") { fix("나는 "); slot("place", noE(r.place || ""), 5); fix("에 있었다. "); }
  if (r.doing || asking === "doing") {
    if (r.doing && sentenceLike(r.doing)) { mine(r.doing.replace(/[.!?]$/, ""), "doing"); fix(". "); } else { fix("하던 일은 "); slot("doing", r.doing, 6); fix(". "); }
  }
  if (r.hold === "빈손") { fix("손에는 "); mine("아무것도 없었다", "hold"); fix(". "); } else if (r.hold || asking === "doing") { fix("손에는 "); slot("hold", r.hold, 3); fix(". "); }
  if (r.worry || asking === "worry") {
    if (r.worry && sentenceLike(r.worry)) { mine(r.worry.replace(/[.!?]$/, ""), "worry"); fix("."); } else { fix("마음에는 "); slot("worry", r.worry, 6); fix("."); }
  }
  return P;
}
function layCells(parts, cols) {
  const cells = [{ c: "", k: "" }];                                    // 첫 칸은 비운다
  let after = false;                                                    // 문장부호 뒤에는 한 칸을 띄지 않는다
  for (const p of parts) {
    if (p.gap) { for (let i = 0; i < p.gap; i++) cells.push({ c: "", k: "gap", key: p.key }); after = false; continue; }
    const toks = p.t.match(/\d{1,2}|[a-z]{1,2}|[\s\S]/gu) || [];
    for (const t of toks) {
      const head = cells.length % cols === 0;
      if (t === " ") { if (!head && !after) cells.push({ c: "", k: p.mine ? "mine" : "", key: p.key }); after = false; continue; }
      if (/[.,!?]/.test(t) && head) { cells[cells.length - 1].c += t; after = true; continue; }
      cells.push({ c: t, k: p.mine ? "mine" : "", key: p.key, dot: /[.,]/.test(t) });
      after = /[.,!?]/.test(t);
    }
  }
  while (cells.length % cols) cells.push({ c: "", k: "" });
  return cells;
}
function manuscriptHTML(rec, cols, { asking = "", minRows = 0 } = {}) {
  const cells = layCells(dayParts(rec, asking), cols);
  while (cells.length < minRows * cols) cells.push({ c: "", k: "" });
  const at = cells.findIndex((c) => c.key === asking);
  return { row: at < 0 ? 0 : Math.floor(at / cols), rows: cells.length / cols,
    html: `<div class="ms" style="--cols:${cols}" aria-hidden="true">${cells.map((c, i) =>
      `<i class="${[c.k, c.dot ? "dot" : "", c.key && c.key === asking ? "now" : "", (i + 1) % cols === 0 ? "e" : ""].filter(Boolean).join(" ")}">${esc(c.c)}</i>`).join("")}</div>` };
}
const plainDay = (rec) => dayParts(rec, "").map((p) => p.t || "").join("").trim();
const colsFor = (width) => Math.max(10, Math.min(16, Math.floor(width / 29)));

/* ---------------- 자리와 진행 상황 ---------------- */
let SEATS = null;
const needCode = () => !!SEATS && SEATS.needs_code && !entryCode();
const seatsOpen = () => !!SEATS && SEATS.left > 0 && SEATS.today_left > 0 && !needCode();   // 생성이 잠시 멈춘 동안에도 접수는 받는다
async function loadSeats(awake = false) {
  if (!API_BASE) return null;
  try { SEATS = await (awake ? apiAwake("/state") : api("/state")); } catch (e) { /* 서버가 쉬는 중이면 모르는 채로 둔다 */ }
  return SEATS;
}
function seatText(full) {                       // 아래 종이에는 짧게, 카드만 드릴 때는 이유를 온전한 문장으로
  if (!API_BASE || !SEATS) return "";
  const [short, why] = needCode() ? ["영상은 전시장에서만", "영상은 전시장에 있는 QR로 들어와야 만들 수 있습니다. "]
    : SEATS.left <= 0 ? ["영상 자리 마감", "영상 자리가 모두 찼습니다. "]
    : SEATS.today_left <= 0 ? ["오늘 영상 자리 마감", "오늘 영상 자리가 모두 찼습니다. "]
    : SEATS.paused ? ["영상은 조금 뒤에", ""]
    : [`영상 자리 ${SEATS.today_left}개 남음${SEATS.live ? "" : " (시험)"}`, ""];
  return full ? why : short;
}
function etaText(v) {
  if (!SEATS || !SEATS.typical_sec) return "몇 분 걸릴 수 있습니다.";
  const turns = v.status === "running" ? 1 : Math.floor((v.position || 0) / Math.max(1, SEATS.parallel)) + 1;
  return `보통 ${Math.max(1, Math.ceil((turns * SEATS.typical_sec) / 60))}분 안에 끝납니다.`;
}
const KEEP = "이 화면을 닫아도 계속 만들어집니다.";
const VIDEO_TEXT = (v) => ({
  sending: ["하루를 보내는 중입니다", "잠시만 기다려 주세요."],
  waking: ["서버를 깨우는 중입니다", "쉬고 있던 서버가 일어나는 데 1분쯤 걸립니다. 이 화면을 그대로 두세요."],
  queued: ["하루를 받았습니다", `기획자가 확인한 뒤 영상을 만들기 시작합니다. ${KEEP}`],
  approved: [v.position ? `앞에 ${v.position}명이 있습니다` : "곧 만들기 시작합니다", `${etaText(v)} ${KEEP}`],
  running: ["내 하루를 영상으로 만들고 있습니다", `${etaText(v)} ${KEEP}`],
  failed: v.blocked ? ["영상을 만들지 못했습니다", "적은 문장이 영상 서비스의 내용 검수에 걸렸습니다. 하던 일이나 손에 든 것을 바꿔 다시 적어 보세요."]
    : ["영상을 만들지 못했습니다", "잠시 뒤 다시 적어 보세요. 아래 카드는 그대로 남습니다."],
  rejected: v.reason === "banned_word" ? ["영상으로 만들 수 없는 표현이 있습니다", "표현을 바꿔 다시 적어 보세요. 아래 카드는 그대로 남습니다."]
    : v.reason === "required" ? ["나의 모습과 있던 곳이 필요합니다", "두 가지를 적으면 영상도 만들어집니다."] : ["영상 요청을 받지 못했습니다", "적은 내용을 확인하고 다시 적어 보세요."],
  capped: ["오늘 영상 자리가 모두 찼습니다", "아래 원문 카드는 그대로 남습니다."],
  closed: ["영상 자리가 모두 찼습니다", "아래 원문 카드는 그대로 남습니다."],
  already: ["이미 영상을 만들었습니다", "한 사람이 한 편씩 만들 수 있습니다. 카드는 몇 장이든 받을 수 있습니다."],
  no_code: ["원문 카드만 만들었습니다", "영상은 전시장 QR로 들어왔을 때 만들 수 있습니다."],
  removed: ["영상을 지웠습니다", "영상과 적은 문장이 서버에서 지워졌습니다."],
  not_ready: ["영상 접수를 준비하고 있습니다", "아래 원문 카드는 그대로 남습니다."],
  offline: ["영상 서버에 연결하지 못했습니다", "아래 카드는 그대로 남습니다. 잠시 뒤 다시 보내 보세요."],
}[v.status] || null);
const STEPS = ["접수", "순서 대기", "만들기", "완성"];
const STEP_AT = { sending: 0, waking: 0, queued: 1, approved: 1, running: 2, done: 3 };
function trackHTML(v) {
  const at = STEP_AT[v.status], text = VIDEO_TEXT(v);
  const list = at === undefined ? "" : `<ol class="track">${STEPS.map((t, i) => `<li class="${i < at ? "past" : i === at ? "now" : ""}"${i === at ? ' aria-current="step"' : ""}>${t}</li>`).join("")}</ol>`;
  return text ? `${list}<div role="status"><h2>${esc(text[0])}</h2><p>${esc(text[1])}</p></div>` : list;
}
function pollStatus(id, onChange) {                                     // 끝날 때까지 물어본다. 돌려준 함수를 부르면 멈춘다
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
      } catch (e) { if (e.status === 404) { onChange({ status: "removed" }); return; } }
    }
  })();
  return () => { stop = true; };
}

/* ---------------- 종이 ---------------- */
const TIMES = [["지금", null], ["새벽", "05:30"], ["아침", "08:30"], ["낮", "12:30"], ["오후", "16:00"], ["저녁", "19:00"], ["밤", "22:00"], ["심야", "01:00"]];
const PLACES = ["도서관", "강의실", "카페", "지하철 안", "버스 정류장", "자취방", "편의점", "회사", "집 앞 골목", "전시장"];
const DOINGS = [
  [/도서관|강의실|학교|열람실|스터디/, ["과제하기", "창밖 보기", "졸음 참기", "노트 정리하기", "전공책 넘기기", "휴대폰 보기"]],
  [/지하철|버스|정류장|기차|택시|역/, ["창밖 보기", "음악 듣기", "창에 기대 졸기", "막차 시간 확인하기", "휴대폰 보기", "자리 양보하기"]],
  [/카페|식당|술집/, ["누군가 기다리기", "노트북 보기", "창밖 보기", "음료 젓기", "이야기 듣기", "휴대폰 보기"]],
  [/편의점|회사|가게|매장|사무실/, ["물건 채워 넣기", "계산하기", "모니터 보기", "퇴근 시간 기다리기", "커피 타기", "창밖 보기"]],
  [/방|집$|기숙사|고시원|부엌/, ["라면 끓이기", "누워서 천장 보기", "빨래 개기", "설거지하기", "노트북 덮기", "불 끄기"]],
  [/길|골목|거리|공원|한강/, ["천천히 걷기", "이어폰 끼고 걷기", "신호 기다리기", "하늘 올려다보기", "전화 받기", "뛰어가기"]],
  [/전시/, ["영상 보기", "원문 읽기", "의자에 앉아 쉬기", "친구와 이야기하기"]],
  [/./, ["창밖 보기", "걷기", "누군가 기다리기", "음악 듣기", "휴대폰 보기", "가만히 앉아 있기"]],
];
const HOLDS = ["휴대폰", "커피", "책", "가방 끈", "우산", "빈손"];
const LOOKS = [["여자", "남자"], ["짧은 머리", "단발머리", "긴 머리", "묶은 머리"], ["안경"], ["후드티", "코트", "패딩", "셔츠", "니트"], ["검은색", "흰색", "회색", "남색", "베이지색", "갈색"]];
const SWATCH = { 검은색: "#1d1d1f", 흰색: "#ffffff", 회색: "#8f9296", 남색: "#26365c", 베이지색: "#d8c3a0", 갈색: "#6d4a32" };
const WORRIES = ["이번 달 월세", "취업 준비", "과제 마감", "엄마 전화", "연락 없는 친구", "잠이 모자람"];

function Paper(root, { data, lines, onState = () => {}, onWatch }) {
  const d = new Date(), pad = (n) => String(n).padStart(2, "0"), iso = (x) => `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`;
  const today = iso(d) >= "2026-01-01" && iso(d) <= "2026-12-31" ? iso(d) : "2026-12-31";
  const nowTime = () => { const x = new Date(); return `${pad(x.getHours())}:${pad(x.getMinutes())}`; };
  const fresh = () => ({ age: null, part: "지금", date: today, time: nowTime(), place: "", doing: "", hold: "", look: "", worry: "", publish: null, card: false });
  let draft = { ...fresh(), ...store.get("draft", {}) };
  if (draft.part === "지금") { draft.date = today; draft.time = nowTime(); }
  if (!draft.age) draft.age = store.get("age", null);
  let step = 0, mode = "write", current = null, open = false, depth = 0, skip = false, from = null, rolled = 0, sawVideo = null;   // depth: 종이를 연 뒤 쌓은 뒤로 가기 수
  const used = () => !!API_BASE && readMine().some((r) => r.video && ["done", "removed", "already", ...BUSY].includes(r.video.status));        // 영상은 한 사람에 한 편
  const canVideo = () => !!API_BASE && !used() && (SEATS === null || seatsOpen());                         // 자리를 아직 모르면 묻고, 보낼 때 서버가 정한다
  let replacing = null;                                                                           // 고쳐서 다시 적는 중인 기록
  const wantsVideo = () => canVideo() && !draft.card;
  const steps = () => ["age", "place", "doing", ...(canVideo() ? ["look"] : []), "worry", "done"];
  const save = () => store.set("draft", draft);
  const chips = (list, on, name) => `<div class="chips">${list.map((t) => `<button type="button" class="chip" data-${name}="${esc(t)}" aria-pressed="${on(t)}">${esc(t)}</button>`).join("")}</div>`;
  const field = (key, label, ph, max, next = "next") => `<label class="sr" for="f-${key}">${esc(label)}</label>
    <input class="field" id="f-${key}" data-f="${key}" value="${esc(draft[key])}" maxlength="${max}" placeholder="${esc(ph)}" autocomplete="off" enterkeyhint="${next}">`;

  const VIEW = {
    age: () => `<h2>몇 살인가요?</h2><p class="hint">소설 속에서 나이가 같은 사람을 찾아 드립니다.</p>
      <div class="cells ten" role="group" aria-label="나이">${Array.from({ length: 10 }, (_, i) => `<button type="button" data-age="${20 + i}" aria-pressed="${draft.age === 20 + i}">${20 + i}</button>`).join("")}</div>
      <p class="answer" id="age-answer" role="status">${draft.age ? esc(sameAge(draft.age, data.works).text) : ""}</p>
      <div class="other"><label for="f-age">20대가 아니라면</label><input class="field small" id="f-age" type="number" inputmode="numeric" min="10" max="99" value="${draft.age && (draft.age < 20 || draft.age > 29) ? draft.age : ""}" placeholder="나이"></div>`,
    place: () => `<h2>어느 때, 어디에 있었나요?</h2><p class="hint">오늘이 아니어도 됩니다. 기억나는 한 장면이면 됩니다.</p>
      <div class="cells eight" role="group" aria-label="때">${TIMES.map(([t]) => `<button type="button" data-part="${t}" aria-pressed="${draft.part === t}">${t}</button>`).join("")}</div>
      <div class="when-row"><input class="field" id="f-date" type="date" aria-label="날짜" min="2026-01-01" max="2026-12-31" value="${draft.date}"><input class="field" id="f-time" type="time" aria-label="시각" value="${draft.time}"></div>
      ${field("place", "있던 곳", "있던 곳", 30)}${chips(PLACES, (t) => draft.place === t, "place")}`,
    doing: () => `<h2>무엇을 하고 있었나요?</h2>
      ${field("doing", "하던 일", "하던 일", 40)}${chips(DOINGS.find(([re]) => re.test(draft.place || " "))[1], (t) => draft.doing === t, "doing")}
      <h3>손에 든 것이 있었나요?</h3>${field("hold", "손에 든 것", "없으면 비워 두세요", 30)}${chips(HOLDS, (t) => draft.hold === t, "hold")}`,
    look: () => `<h2>영상 속 나는 어떤 모습인가요?</h2><p class="hint">사진은 받지 않습니다. 적은 모습은 영상을 만드는 데만 쓰고 공개하지 않습니다.</p>
      ${field("look", "나의 모습", "고르거나 직접 적어 주세요", 60)}
      ${[["사람", [...LOOKS[0], ...LOOKS[2]]], ["머리", LOOKS[1]], ["옷", LOOKS[3]], ["옷 색", LOOKS[4]]].map(([name, row]) => `<div class="pick" role="group" aria-label="${name}"><span>${name}</span><div class="chips">${row.map((t) =>
        `<button type="button" class="chip${SWATCH[t] ? " dye" : ""}" data-look="${t}" aria-pressed="${lookSet().has(t)}"${SWATCH[t] ? ` aria-label="${t}" title="${t}" style="--dye:${SWATCH[t]}"` : ""}>${SWATCH[t] ? "" : t.replace(/ ?머리$/, "")}</button>`).join("")}</div></div>`).join("")}
      <p><button type="button" class="link" data-act="card-only">영상 없이 원문 카드만 받을게요</button></p>`,
    worry: () => `<h2>마음에 걸린 일이 있었나요?</h2><p class="hint">다른 관람객에게는 보이지 않습니다. 적지 않아도 됩니다.</p>
      ${field("worry", "마음에 걸린 일", "마음에 걸린 일", 80, "done")}${chips(WORRIES, (t) => draft.worry === t, "worry")}`,
    done: () => `<h2>${wantsVideo() ? "이 하루로 영상을 만들까요?" : "이 하루로 카드를 만들까요?"}</h2>
      ${wantsVideo() ? `<fieldset class="publish"><legend>완성된 영상을 어디에 둘까요?</legend>
        <label><input type="radio" name="publish" value="yes"${draft.publish === true ? " checked" : ""}><span><b>오늘의 하루들에 걸기</b>영상과 시각, 있던 곳, 하던 일, 손에 든 것이 이 사이트와 전시장 화면에 나옵니다.</span></label>
        <label><input type="radio" name="publish" value="no"${draft.publish === false ? " checked" : ""}><span><b>나만 보기</b>영상 주소를 아는 사람만 볼 수 있습니다.</span></label></fieldset>
        ${SEATS && !SEATS.live ? '<p class="hint">지금은 시험 운영 중이라 내 하루 대신 시험 영상이 나옵니다.</p>' : ""}
        <details class="p-more"><summary>적은 내용을 이렇게 씁니다</summary>
          <p>이름, 연락처, 사진은 받지 않습니다. 나이는 이 ${HERE} 안에서만 씁니다.</p>
          <p>나의 모습, 때와 곳, 하던 일, 손에 든 것은 AI 영상 서비스(힉스필드)로 보내 영상을 만듭니다.</p>
          <p>마음에 걸린 일은 우리 서버에서 영상의 분위기를 고르는 데만 쓰고, AI 영상 서비스로 보내지 않습니다.</p>
          <p>전시를 운영하는 기획자는 관리 화면에서 적은 문장을 볼 수 있습니다.</p>
          <p>영상은 언제든 공개를 끄거나 지울 수 있습니다. 지우면 적은 문장도 서버에서 지워집니다.</p></details>`
    : `<p class="hint">${esc(used() ? "영상은 한 사람이 한 편씩 만들 수 있습니다. " : seatText(true))}가장 가까운 소설 속 하루를 찾아 원문 한 줄과 함께 카드로 드립니다. 적은 내용은 이 ${HERE}에만 남습니다.</p>
      ${draft.card && canVideo() ? '<p><button type="button" class="link" data-act="with-video">영상도 만들게요</button></p>' : ""}`}`,
  };
  const NEXT = () => (steps()[step] === "done" ? (wantsVideo() ? "영상 만들기" : "원문 카드 받기") : (steps()[step] === "worry" && !draft.worry) || (steps()[step] === "age" && !draft.age) ? "건너뛰기" : "다음");

  /* 모습: 고른 말과 직접 적은 말을 한 줄로 합친다 */
  const lookSet = () => { const s = new Set(); LOOKS.flat().forEach((t) => { if (new RegExp(`(^|[ ,])${t}($|[ ,])`).test(draft.look)) s.add(t); }); return s; };
  function toggleLook(t) {
    const on = lookSet(), row = LOOKS.find((r) => r.includes(t));
    if (on.has(t)) on.delete(t); else { row.forEach((x) => on.delete(x)); on.add(t); }
    const known = new Set(LOOKS.flat());
    const extra = draft.look.split(",").map((x) => x.trim()).filter((x) => x && !x.split(" ").every((y) => known.has(y)) && !known.has(x));
    const one = (i) => LOOKS[i].find((x) => on.has(x));
    draft.look = [one(0), one(1), one(2), [one(4), one(3)].filter(Boolean).join(" "), ...extra].filter(Boolean).join(", ").slice(0, 60);
  }

  function renderWrite(focus = false) {
    const list = steps();
    step = Math.max(0, Math.min(step, list.length - 1));
    const key = list[step];
    sawVideo = canVideo();
    root.innerHTML = `<form class="w" novalidate>
      <div class="w-top"><button type="button" class="round only-sheet" data-act="close" aria-label="닫기">${ICON.close}</button><strong class="only-wide">나의 하루도 기록하기</strong>
        <p class="w-prog" aria-label="${list.length}단계 가운데 ${step + 1}단계">${list.map((_, i) => `<i class="${i <= step ? "on" : ""}"></i>`).join("")}</p></div>
      <div class="ms-window${key === "done" ? " full" : ""}" id="ms"></div>
      <div class="w-body" id="w-body" tabindex="-1">${VIEW[key]()}<p class="form-error" id="w-error" role="alert"></p></div>
      <div class="w-nav">${step ? '<button type="button" class="btn line" data-act="back">이전</button>' : ""}<button type="submit" class="btn ink" id="w-next">${NEXT()}</button></div></form>`;
    drawMs();
    root.scrollTop = 0;
    if (focus) $("w-body").focus({ preventScroll: true });
  }
  function drawMs() {
    const box = $("ms");
    if (!box) return;
    const key = steps()[step], cols = colsFor(box.clientWidth || 340);
    const m = manuscriptHTML(draft, cols, { asking: key === "look" || key === "done" ? "" : key, minRows: 3 });
    const top = key === "done" ? 0 : key === "look" ? m.rows - 3 : Math.max(0, Math.min(m.row - (key === "age" ? 0 : 1), m.rows - 3));
    box.innerHTML = m.html;
    const ms = box.firstElementChild, line = ms.firstElementChild.getBoundingClientRect().height + 7;     // 한 줄 높이. 적는 줄이 늘 보이도록 종이를 밀어 올린다
    box.style.height = `${Math.ceil((key === "done" ? m.rows : 3) * line - 7)}px`;
    ms.style.transform = `translateY(${-rolled}px)`;
    rolled = top * line;
    ms.getBoundingClientRect();
    ms.style.transition = "transform .35s ease";
    ms.style.transform = `translateY(${-rolled}px)`;
  }
  const say = (t) => { $("w-error").textContent = t; if (t) $("w-error").scrollIntoView({ block: "nearest" }); };
  function valid() {
    const key = steps()[step];
    if (key === "place" && !scrub(draft.place)) { say("있던 곳을 고르거나 적어 주세요."); return false; }
    if (key === "doing" && !scrub(draft.doing)) { say("하던 일을 고르거나 적어 주세요."); return false; }
    if (key === "look" && !draft.card && !scrub(draft.look)) { say("모습을 하나 이상 고르거나, 아래에서 원문 카드만 받기를 눌러 주세요."); return false; }
    if (key === "done" && wantsVideo() && draft.publish === null) { say("완성된 영상을 어디에 둘지 골라 주세요."); return false; }
    return true;
  }
  function forward() {
    if (!valid()) return;
    save();
    if (steps()[step] === "done") return submit();
    step += 1;
    if (open) { history.pushState({ paper: step }, ""); depth += 1; }
    renderWrite(true);
  }
  function back() {
    if (open && depth > 1) return history.back();
    step -= 1;
    renderWrite(true);
  }

  root.addEventListener("submit", (e) => { e.preventDefault(); forward(); });
  root.addEventListener("input", (e) => {
    const t = e.target;
    if (t.dataset.f) { draft[t.dataset.f] = t.value; if (t.dataset.f === "look") draft.card = false; syncChips(); say(""); }
    if (t.id === "f-age") { const n = parseInt(t.value, 10); draft.age = n >= 10 && n <= 99 ? n : null; paintAge(); }
    if (t.id === "f-date" && t.value) { draft.date = t.value; draft.part = ""; syncChips(); }
    if (t.id === "f-time" && t.value) { draft.time = t.value; draft.part = ""; syncChips(); }
    if (t.name === "publish") { draft.publish = t.value === "yes"; say(""); }
    if ($("w-next")) $("w-next").textContent = NEXT();
    drawMs(); save();
  });
  function syncChips() {
    root.querySelectorAll(".chip, [data-part]").forEach((c) => {
      const [k, v] = Object.entries(c.dataset)[0];
      c.setAttribute("aria-pressed", k === "look" ? lookSet().has(v) : (k === "part" ? draft.part : draft[k]) === v);
    });
  }
  function paintAge() {
    root.querySelectorAll("[data-age]").forEach((b) => b.setAttribute("aria-pressed", Number(b.dataset.age) === draft.age));
    $("age-answer").textContent = draft.age ? sameAge(draft.age, data.works).text : "";
    store.set("age", draft.age);
  }
  root.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b || !root.contains(b)) return;
    const s = b.dataset;
    if (s.age) { draft.age = draft.age === Number(s.age) ? null : Number(s.age); $("f-age").value = ""; paintAge(); }
    else if (s.part) {
      const t = TIMES.find((x) => x[0] === s.part)[1];
      draft.part = s.part; draft.time = t || nowTime();
      // 오늘 아직 오지 않은 시각을 고르면 어제의 일로 본다
      draft.date = t && t > nowTime() ? iso(new Date(new Date(`${today}T12:00:00`).getTime() - 864e5)) : today;
      if (draft.date < "2026-01-01") draft.date = "2026-01-01";
      $("f-time").value = draft.time; $("f-date").value = draft.date; syncChips();
    } else if (s.look) { toggleLook(s.look); $("f-look").value = draft.look; syncChips(); say(""); }
    else if (["place", "doing", "hold", "worry"].some((k) => s[k])) {
      const k = ["place", "doing", "hold", "worry"].find((x) => s[x]);
      draft[k] = draft[k] === s[k] ? "" : s[k]; $(`f-${k}`).value = draft[k]; syncChips(); say("");
    } else if (s.act === "back") return back();
    else if (s.act === "close") return api_.close();
    else if (s.act === "card-only") { draft.card = true; return forward(); }
    else if (s.act === "with-video") { draft.card = false; step = steps().indexOf(scrub(draft.look) ? "done" : "look"); return renderWrite(true); }
    else if (s.act) return act(s.act, b);
    if (s.look) draft.card = false;
    if ($("w-next")) $("w-next").textContent = NEXT();
    if (mode === "write") { drawMs(); save(); }
  });

  /* ---------- 다 적은 뒤 ---------- */
  function submit() {
    const rec = { id: Date.now(), date: draft.date, time: draft.time, place: noE(scrub(draft.place)), doing: scrub(draft.doing), hold: scrub(draft.hold), worry: scrub(draft.worry),
      age: draft.age, appearance: wantsVideo() ? scrub(draft.look) : "", consent: wantsVideo() && draft.publish === true };
    const m = matchDay(rec, lines);
    rec.lineId = m.line.id; rec.why = m.why;
    const list = readMine().filter((x) => x.id !== replacing);
    replacing = null;
    list.unshift(rec);
    rec.stored = writeMine(list);
    store.set("draft", { ...draft, publish: null });
    show(rec);
    if (rec.appearance) requestVideo(rec);
    onState(api_.state());
  }
  function updateMine(rec) {
    const list = readMine(), i = list.findIndex((x) => x.id === rec.id);
    if (i >= 0) { list[i] = rec; writeMine(list); }
  }
  async function requestVideo(rec) {
    const set = (v) => { rec.video = v; updateMine(rec); paintVideo(rec); onState(api_.state()); };
    set({ status: "sending" });
    const body = { device_id: deviceId(), code: entryCode(), appearance: rec.appearance, day_date: rec.date, day_time: rec.time, place: rec.place, doing: rec.doing,
      holding: rec.hold === "빈손" ? "" : rec.hold, worry: rec.worry, line_id: rec.lineId, consent_public: !!rec.consent };
    for (let i = 0; i < 9; i++) {                                        // 서버가 쉬고 있으면 약 1분 걸려 깨어난다
      try { set(await api("/requests", body)); await loadSeats(); onState(api_.state()); poll(rec); return; }
      catch (e) { if (e.status && e.status < 500) return set({ status: "rejected", reason: "invalid" }); }
      set({ status: "waking" });
      await wait(8000);
    }
    set({ status: "offline" });
  }
  const polling = new Set();
  function poll(rec) {
    const id = rec.video && rec.video.id;
    if (!API_BASE || !id || !BUSY.includes(rec.video.status) || polling.has(id)) return;
    polling.add(id);
    pollStatus(id, (v) => {
      rec.video = { ...rec.video, ...v };
      if (current && current.id === rec.id) { current.video = rec.video; paintVideo(current); }
      if (!BUSY.includes(v.status)) { polling.delete(id); loadSeats(); }
      onState(api_.state(), v.status === "done" ? rec : null);
    });
  }

  function show(rec, focus = true) {
    mode = "mine"; current = rec;
    if (open && depth > 1) { skip = true; history.go(1 - depth); depth = 1; }   // 다 적었으니 질문으로 되돌아가지 않게 한다
    const l = lines.find((x) => x.id === rec.lineId), w = data.works.find((x) => x.id === l.work);
    root.innerHTML = `<div class="w r">
      <div class="w-top"><button type="button" class="round only-sheet" data-act="close" aria-label="닫기">${ICON.close}</button></div>
      <div class="r-video" id="r-video" hidden></div>
      <article class="card" id="card" tabindex="-1"><div id="card-ms"></div><p class="sr">${esc(plainDay(rec))}</p>
        <div class="card-pair">${pairHTML(l)}
          <dl><div><dt>닮은 점</dt><dd>${esc(rec.why.join(", "))}</dd></div><div><dt>다른 조건</dt><dd>${esc(l.diff)} <span class="src">(${esc(l.diffSrc)})</span></dd></div></dl></div></article>
      <div class="r-actions"><button type="button" class="btn ink" data-act="save">카드를 이미지로 저장</button>
        ${w && w.video ? `<button type="button" class="btn line" data-act="person" data-id="${esc(w.id)}">${esc(l.person)}의 하루 보기</button>` : ""}</div>
      <p class="hint" id="card-note" role="status">${rec.stored ? `카드는 이 ${HERE}에 남아 있습니다.` : ""}${rec.worry ? " 저장한 이미지에는 마음에 걸린 일도 적혀 있습니다." : ""}</p>
      <div class="r-list" id="r-list"></div>
      <p><button type="button" class="link" data-act="again">하루 하나 더 적기</button></p></div>`;
    drawCard();
    if (rec.video && API_BASE) paintVideo(rec);      // 관람객 영상을 꺼 둔 동안에는 예전 영상 기록이 있어도 카드만 보인다
    paintList();
    root.scrollTop = 0;
    if (focus) $("card").focus({ preventScroll: true });
    poll(rec);
  }
  const drawCard = () => { const b = $("card-ms"); if (b && current) b.innerHTML = manuscriptHTML(current, colsFor(b.clientWidth || 320)).html; };
  function paintVideo(rec) {
    const box = $("r-video");
    if (!box || !current || current.id !== rec.id) return;
    const v = rec.video || {};
    box.hidden = false;
    if (v.status === "done" && v.video_url) {
      box.innerHTML = `<div class="frame still"><video src="${esc(v.video_url)}" poster="${esc(stillOf(v.video_url))}" muted autoplay loop playsinline controls></video><span class="ai">AI 재현</span></div>
        <h2>${v.public ? "오늘의 하루들에 걸렸습니다" : "내 하루가 영상이 되었습니다"}</h2><p>${v.public ? "이 사이트와 전시장 화면에 나옵니다." : "주소를 아는 사람만 볼 수 있습니다."}${v.dry_run ? " 지금은 시험 영상입니다." : ""}</p>
        <div class="r-actions"><button type="button" class="btn ink" data-act="share">영상 주소 보내기</button><a class="btn line" href="day.html#${esc(v.id)}">공개 바꾸기, 지우기</a></div><p class="hint" id="share-note" role="status"></p>`;
      return;
    }
    const again = ["failed", "rejected"].includes(v.status), resend = v.status === "offline";
    box.innerHTML = `${trackHTML(v)}${again || resend ? `<div class="r-actions"><button type="button" class="btn ink" data-act="${resend ? "resend" : "fix"}">${resend ? "다시 보내기" : "고쳐서 다시 적기"}</button></div>` : ""}
      ${BUSY.includes(v.status) && onWatch ? '<div class="r-actions only-sheet"><button type="button" class="btn line" data-act="watch">기다리는 동안 다른 하루 보기</button></div>' : ""}`;
  }
  function paintList() {
    const list = readMine().filter((r) => r.id !== current.id), box = $("r-list");
    box.innerHTML = list.length ? `<h3>이 ${HERE}에 남긴 다른 하루</h3><ul>${list.map((r) => {
      const l = lines.find((x) => x.id === r.lineId);
      return `<li><button type="button" class="r-open" data-act="open" data-id="${r.id}"><b>${esc(clock(r.time))} ${esc(r.place)}</b><span>${esc(dateKo(r.date))}${l ? `, ${esc(l.person)}의 하루와 가까움` : ""}</span></button><button type="button" class="link" data-act="drop" data-id="${r.id}">지우기</button></li>`;
    }).join("")}</ul>` : "";
  }
  async function act(a, b) {
    if (a === "save") {
      b.disabled = true;
      try { await saveCardImage(current, lines.find((x) => x.id === current.lineId)); } catch (x) { $("card-note").textContent = "이미지를 만들지 못했습니다. 화면을 캡처해 저장해 주세요."; }
      b.disabled = false;
    }
    if (a === "person") openPerson(data.works, await loadJSON("data/scenes.json"), b.dataset.id);
    if (a === "share") shareLink(dayLink(current.video.id), "2026년 나의 하루", $("share-note"));
    if (a === "watch") { if (open) api_.close(); onWatch(); }
    if (a === "resend") requestVideo(current);
    if (a === "fix" || a === "again") {
      if (a === "again") draft = { ...fresh(), age: draft.age, look: draft.look, card: draft.card };
      else replacing = current.id;                 // 만들지 못한 기록은 새로 적은 하루로 바꾼다
      mode = "write"; step = a === "fix" ? steps().indexOf("doing") : 1; save(); renderWrite(true);
    }
    if (a === "open") { const r = readMine().find((x) => x.id === Number(b.dataset.id)); if (r) { r.stored = true; show(r); } }
    if (a === "drop") { writeMine(readMine().filter((x) => x.id !== Number(b.dataset.id))); paintList(); }
  }

  /* ---------- 열고 닫기 (컴퓨터에서는 오른쪽에 늘 펼쳐져 있다) ---------- */
  const api_ = {
    open(which = "write") {
      const st = api_.state(), last = st.going || st.done || readMine()[0];        // 영상이 있는 하루를 먼저 보여 준다
      if (which === "mine" && last) { last.stored = true; if (!current || current.id !== last.id || mode !== "mine") show(last, false); }
      else if (which === "write" && mode !== "write") { mode = "write"; step = 0; renderWrite(); }
      const target = () => root.querySelector(".w-body, .card") || root;
      if (wide.matches) { target().focus({ preventScroll: true }); return; }
      if (open) return;
      from = document.activeElement;
      open = true; depth = 1;
      root.classList.add("open"); root.removeAttribute("inert");
      document.documentElement.classList.add("lock");
      document.querySelectorAll("[data-behind]").forEach((x) => x.setAttribute("inert", ""));
      openLayer({ paper: step }, (st) => {
        if (skip) { skip = false; return "keep"; }
        if (st && st.paper !== undefined && mode === "write") { depth -= 1; step = st.paper; renderWrite(true); return "keep"; }
        shut();
      });
      setTimeout(() => target().focus({ preventScroll: true }), 60);
      drawMs(); drawCard();
    },
    close() {
      if (!open) return;
      const n = depth;
      layers.pop(); shut(); history.go(-n);        // 질문마다 쌓인 뒤로 가기를 한꺼번에 지운다
    },
    state() {
      if (!API_BASE) return { any: readMine().length > 0 };
      const going = readMine().find((r) => r.video && r.video.id && BUSY.includes(r.video.status)) || (current && current.video && ["sending", "waking"].includes(current.video.status) ? current : null);
      const done = readMine().find((r) => r.video && r.video.status === "done");
      return { going, done, any: readMine().length > 0 };
    },
    refresh() { if (mode === "write" && sawVideo !== canVideo()) { const y = root.scrollTop; renderWrite(); root.scrollTop = y; } },   // 영상 자리가 열리거나 닫혔을 때만 다시 그린다
    resume() { if (API_BASE) readMine().filter((r) => r.video && r.video.id && BUSY.includes(r.video.status)).slice(0, 3).forEach(poll); },
  };
  function shut() {
    open = false; depth = 0;
    root.classList.remove("open"); root.setAttribute("inert", "");
    document.documentElement.classList.remove("lock");
    document.querySelectorAll("[data-behind]").forEach((x) => x.removeAttribute("inert"));
    if (from && from.focus) from.focus({ preventScroll: true });
  }
  const fit = () => { if (wide.matches) { root.removeAttribute("inert"); if (open) { shut(); root.removeAttribute("inert"); } } else if (!open) root.setAttribute("inert", ""); drawMs(); drawCard(); };
  wide.addEventListener("change", fit);
  addEventListener("resize", () => { drawMs(); drawCard(); });
  renderWrite();
  fit();
  return api_;
}

/* ---------------- 카드를 1080x1350 이미지로 저장 ---------------- */
async function saveCardImage(rec, l) {
  const W = 1080, H = 1350, X = 72, IN = W - X * 2, SERIF = '"Noto Serif KR", "Nanum Myeongjo", AppleMyungjo, serif', SANS = '-apple-system, "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif';
  const INK = "#1b2733", INK2 = "#56626f", BLUE = "#3b5d78", LINE = "rgba(104,136,161,0.75)";
  const who = `${l.year} ${l.book} ${l.person}, ${l.ageText}`;
  if (document.fonts && document.fonts.load) {
    try { await document.fonts.load(`600 40px "Noto Serif KR"`, plainDay(rec) + who + l.quote + "그들도 우리와 같은 나이였다 나의 하루 가장 가까운 소설 속 하루"); } catch (e) { /* 기본 글꼴로 그린다 */ }
  }
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d");
  const wrap = (text, font, w) => {
    g.font = font;
    const out = [];
    let cur = "";
    for (const word of String(text).split(" ")) {
      const t = cur ? `${cur} ${word}` : word;
      if (g.measureText(t).width <= w) { cur = t; continue; }
      if (cur) out.push(cur);
      cur = "";
      for (const ch of word) { if (g.measureText(cur + ch).width > w) { out.push(cur); cur = ch; } else cur += ch; }
    }
    if (cur) out.push(cur);
    return out;
  };
  const plan = (cols, q) => {                                            // 칸 크기와 글자 크기를 줄여 가며 한 장에 맞춘다
    const cell = IN / cols, gapY = Math.round(cell * 0.24), cells = layCells(dayParts(rec, ""), cols), rows = cells.length / cols, ops = [];
    let y = 168;
    ops.push({ ms: cells, cols, cell, gapY, y });
    y += rows * cell + (rows - 1) * gapY + 62;
    const add = (t, font, color, lh, x = X) => { for (const ln of wrap(t, font, IN - (x - X))) { ops.push({ t: ln, font, color, x, y }); y += lh; } };
    add("가장 가까운 소설 속 하루", `500 26px ${SANS}`, BLUE, 44);
    add(who, `600 34px ${SERIF}`, INK, 62);
    add(l.quote, `600 ${q}px ${SERIF}`, INK, Math.round(q * 1.68));
    y += 12;
    add(`원문: ${l.src}`, `400 23px ${SANS}`, INK2, 40);
    y += 18;
    add(`닮은 점  ${rec.why.join(", ")}`, `400 27px ${SANS}`, INK, 42);
    add(`다른 조건  ${l.diff}`, `400 27px ${SANS}`, INK, 42);
    add(`출처: ${l.diffSrc}`, `400 22px ${SANS}`, INK2, 34);
    return { ops, y };
  };
  let p;
  for (const [cols, q] of [[14, 42], [15, 38], [16, 34], [18, 31], [20, 28], [22, 26]]) { p = plan(cols, q); if (p.y <= H - 88) break; }
  g.fillStyle = "#f3ede1"; g.fillRect(0, 0, W, H);
  g.textBaseline = "alphabetic";
  g.fillStyle = INK; g.font = `600 34px ${SERIF}`; g.fillText("나의 하루", X, 104);
  g.textAlign = "right"; g.fillStyle = INK2; g.font = `400 24px ${SANS}`; g.fillText("그들도 우리와 같은 나이였다", W - X, 102); g.textAlign = "left";
  for (const o of p.ops) {
    if (o.ms) {
      g.strokeStyle = LINE; g.lineWidth = 2;
      o.ms.forEach((x, i) => {
        const cx = X + (i % o.cols) * o.cell, cy = o.y + Math.floor(i / o.cols) * (o.cell + o.gapY);
        g.strokeRect(cx, cy, o.cell, o.cell);
        if (!x.c) return;
        g.fillStyle = x.k === "mine" ? INK : INK2; g.font = `600 ${Math.round(o.cell * (x.c.length > 1 ? 0.5 : 0.6))}px ${SERIF}`;
        if (x.dot) { g.textAlign = "left"; g.fillText(x.c, cx + o.cell * 0.16, cy + o.cell * 0.78); } else { g.textAlign = "center"; g.fillText(x.c, cx + o.cell / 2, cy + o.cell * 0.72); }
        g.textAlign = "left";
      });
      continue;
    }
    g.font = o.font; g.fillStyle = o.color; g.fillText(o.t, o.x, o.y);
  }
  g.font = `400 22px ${SANS}`; g.fillStyle = INK2;
  g.fillText(`${location.host ? `${location.host}  ` : ""}기획 국필호`, X, H - 48);
  const blob = await new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("blob"))), "image/png"));
  const name = `my-day-card-${rec.date}.png`, file = typeof File === "function" ? new File([blob], name, { type: "image/png" }) : null;
  if (file && navigator.canShare && navigator.canShare({ files: [file] }) && matchMedia("(pointer: coarse)").matches) {
    try { await navigator.share({ files: [file], title: "나의 원문 카드" }); return; } catch (e) { if (e && e.name === "AbortError") return; }
  }
  const url = URL.createObjectURL(blob), a = document.createElement("a");
  a.href = url; a.download = name;
  document.body.append(a); a.click();
  setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 5000);
}
