// 나의 하루를 적는 종이: 직접 적기(기본)와 질문에 답하며 적기, 원고지, 가장 가까운 하루 찾기, 영상 요청과 진행 상황, 카드 저장

/* ---------------- 가장 가까운 하루 찾기 ---------------- */
// 있던 곳, 마음에 걸린 일, 손에 든 것을 묶음으로 나누는 낱말 목록
// sim: 질문에 답해 적었을 때의 닮은 점, told: 직접 적은 글에서 찾았을 때의 닮은 점, not: 낱말이 겹쳐 잘못 걸리는 말, soft: 직접 적은 글에서는 보지 않는 말
const PLACE = {
  이동: { sim: "어딘가로 가는 중", told: "오가는 길의 이야기", kw: ["버스", "지하철", "전철", "기차", "열차", "택시", "정류장", "전차", "KTX", "ktx", "통학", "출근길", "퇴근길", "차 안", "차안", "환승", "막차", "첫차", "운전", "대리기사", "배달", "트럭"], not: ["버스킹", "운전면허"] },
  길: { sim: "길 위에서", told: "길 위의 이야기", kw: ["거리", "산책", "천변", "한강", "공원", "골목", "횡단보도", "걷", "걸었", "걸어"], end: ["길"], not: ["걱정거리", "먹을거리", "먹거리", "볼거리", "일거리", "할 거리", "이야깃거리", "고민거리", "손길", "눈길", "발길", "걷어", "걸어 두", "걸어 놓", "전화를 걸", "말을 걸"] },
  역: { sim: "사람 많은 역에서", told: "역에서의 이야기", kw: ["터미널", "공항", "대합실", "플랫폼", "승강장"], end: ["역"], not: ["지역", "구역", "영역", "무역", "역할", "번역", "전역", "내역", "주역", "통역"] },
  카페: { sim: "카페에 앉아", told: "카페나 가게에 앉은 이야기", kw: ["카페", "커피숍", "스타벅스", "다방", "술집", "호프", "펍", "식당", "포차"], not: ["카페인"] },
  일터: { sim: "일하는 자리에서", told: "일하는 이야기", kw: ["약국", "가게", "매장", "편의점", "회사", "사무실", "알바", "아르바이트", "카운터", "공장", "상점", "근무", "일터", "직장", "출근"], not: ["가게 되", "가게 됐", "가게 돼", "가게 된", "가게 해", "가게 하"] },
  학교: { sim: "배우고 가르치는 자리에서", told: "배우고 가르치는 이야기", kw: ["학교", "강의실", "교실", "도서관", "학원", "캠퍼스", "과외", "스터디", "열람실", "대학", "수업"] },
  집: { sim: "집에서", told: "집과 방의 이야기", kw: ["자취", "기숙사", "고시원", "원룸", "부엌", "거실", "본가", "침대", "하숙"], end: ["집", "방"],
    not: ["가방", "물집", "지방", "책방", "노래방", "PC방", "피시방", "찜질방", "다방", "맛집", "술집", "찻집", "빵집", "국밥집", "고깃집", "횟집", "분식집", "옆집", "금방", "한방", "사방", "해방", "개방", "모방", "예방", "전방", "후방", "상대방", "서방", "남방", "난방", "냉방", "모집", "편집", "수집", "고집", "밀집", "문집", "시집", "트집", "단톡방", "톡방", "채팅방"] },
  교회: { sim: "기도하는 자리에서", told: "기도하는 이야기", kw: ["교회", "성당", "예배", "법당", "기도하", "기도를", "기도회", "기도실", "기도원"] },
};
const WORRY = {
  돌봄: { sim: "누군가를 돌보는 일", told: "돌보는 이야기", kw: ["간병", "간호", "입원", "요양", "응급실", "수술", "편찮", "아프신", "아프셔", "아프시", "병실", "병원", "치매", "재활", "돌보", "돌봄"], not: ["수술실 드라마"] },
  면접: { sim: "면접", told: "면접 이야기", kw: ["면접", "자소서", "자기소개서", "불합격", "탈락", "서류에서"] },
  취업: { sim: "취업 걱정", told: "취업 이야기", kw: ["취업", "취준", "백수", "무직", "공채", "구직", "일자리", "채용", "이력서", "서류 전형", "놀고 있", "불합격"], re: /(서류|지원서|원서|입사 ?지원)[^.!?\n]{0,16}(넣|냈|떨어|탈락|광탈|붙|합격)/ },
  고향: { sim: "집으로 가고 싶은 마음", told: "고향 이야기", kw: ["고향", "본가", "명절", "추석", "설날", "귀성", "집에 내려", "집이 멀", "시골", "기일", "성묘"] },
  가족: { sim: "가족 생각", kw: ["엄마", "어머니", "아빠", "아버지", "부모", "가족", "집안", "동생", "누나", "언니", "오빠", "할머니", "할아버지", "본가", "형이", "형한테", "형과", "우리 형"], not: ["집안일", "인형", "대형", "유형", "모형", "전형", "소형", "신형", "구형", "성형", "균형"] },
  돈: { sim: "돈 걱정", told: "돈 이야기", kw: ["돈", "월세", "등록금", "생활비", "알바비", "용돈", "빚", "대출", "카드값", "통장", "월급", "장학금", "적금", "비싸", "가난", "이자", "관리비", "수리비", "잔액", "일당", "시급", "학자금", "벌금", "축의금", "부조", "전세", "보증금", "집주인", "카드 할부"], not: ["돈까스", "돈가스", "돈카츠", "돈코츠", "이자카야", "빚어", "빚은"] },
  일: { sim: "일과 앞날 걱정", told: "일과 앞날 이야기", kw: ["취업", "진로", "직장", "일자리", "면접", "자소서", "자기소개서", "졸업", "인턴", "회사", "시험", "공채", "합격", "백수", "무직", "미래", "앞날", "내년", "퇴사", "이직", "구직", "팀장", "상사", "보고서", "배달", "대리운전", "알바", "아르바이트"] },
  외로움: { sim: "혼자라는 마음", kw: ["외로", "혼자", "쓸쓸", "고독", "친구", "연락", "보고 싶", "그리워", "그립", "헤어진", "헤어졌", "이별"], soft: ["친구", "연락"] },
  가르침: { sim: "누군가를 가르치는 일", kw: ["가르치", "가르쳤", "가르쳐", "가르칠", "가르친", "아이들", "학생들", "과외", "수업 준비", "발표", "조교", "멘토", "후배", "교생", "실습"], soft: ["발표", "후배", "아이들", "실습"] },
  글: { sim: "써야 할 글", told: "글 쓰는 이야기", kw: ["글", "원고", "과제", "리포트", "레포트", "논문", "소설", "기록", "일기", "마감", "창작"], not: ["글쎄", "글로벌", "이글", "댓글", "한글", "구글", "싱글", "정글", "글렀", "일기예보"] },
  피곤: { sim: "지친 몸", kw: ["피곤", "지쳐", "지친", "졸려", "졸리", "졸음", "졸기", "졸았", "잠을", "잠이", "못 잤", "못잤", "힘들", "녹초", "아파", "야근", "밤샘", "밤을 새", "밤을 샜", "밤새 뒤척"], not: ["아파트"] },
  배고픔: { sim: "끼니 걱정", told: "끼니 이야기", kw: ["배고", "끼니", "굶", "식비", "밥값", "밥을 못"] },
  좋음: { sim: "기분 좋은 하루", told: "마음이 놓이는 이야기", kw: ["좋았", "좋은 날", "좋다", "행복", "웃었", "웃음이", "기뻤", "기쁘", "기뻐", "즐거", "설렜", "설레", "뿌듯", "다행", "괜찮다고", "맛있", "편안", "신났", "신이 났", "축하"], not: ["안 좋", "좋겠", "좋을 텐데", "좋았을", "좋았으면"], neg: /(좋|행복|즐겁|즐거|기쁘|편안|뿌듯|설레|맛있|웃)[가-힣]{0,2}(지|질|지는|지도|지가) ?(않|못|안)|(안|못) ?(행복|좋|즐거|기쁘|편안|웃)/g },
  결정: { sim: "정해야 할 일", kw: ["결정", "선택", "포기", "정해야", "갈림길", "어떻게 해야", "뭘 해야", "뭐 해야", "어떻게 살", "막막"], told: "정해야 할 일 이야기" },
};
const ITEM = {
  책: { sim: "손에 든 읽을거리", told: "읽을거리", kw: ["잡지", "소설", "교재", "신문", "전공책", "책"], not: ["산책", "책상", "책임", "대책", "정책", "자책", "책방", "신문고"] },
  노트: { sim: "손에 든 공책과 펜", told: "공책과 펜", kw: ["노트", "공책", "만년필", "연필", "수첩", "다이어리", "아이패드", "태블릿", "펜"], not: ["노트북", "펜션", "오픈"] },
  돈: { sim: "손에 쥔 돈", told: "지갑 속 이야기", kw: ["동전", "지갑", "카드", "현금", "영수증", "돈"], not: ["돈까스", "돈가스", "돈카츠", "돈코츠"] },
  밥: { sim: "밥 한 그릇", kw: ["밥", "도시락", "김밥", "컵라면", "숟가락", "그릇", "빵", "주먹밥"], not: ["밥값", "국밥집", "빵집", "빵빵"] },
};
// 얼마나 닮았는지: 글에 나온 일을 시각보다 크게 친다
const PET = /강아지|고양이|반려|댕댕|냥이/;                       // 짐승의 병원 이야기는 간병으로 읽지 않는다
const POINT = { 돌봄: 8, 면접: 8, 취업: 6, 고향: 7, 글: 5, 좋음: 5, 가르침: 4, 배고픔: 4, 외로움: 3.5, 돈: 3.5, 일: 3, 결정: 2.5, 피곤: 2.5, 가족: 2.5 };
const NUM = ["열두", "한", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉", "열", "열한"];
const nearPart = (a, b) => { const d = Math.abs(PARTS.indexOf(a) - PARTS.indexOf(b)); return d === 1 || d === PARTS.length - 1; };
const stripJosa = (t) => t.replace(/(에서는|에서도|에서|으로|에는|에도|에|로|은|는|이|가|을|를|의|안|앞|근처|쪽)$/, "");
function hits(text, cat, free) {
  if (!text) return false;
  const t = (cat.not || []).reduce((x, n) => x.split(n).join(" "), cat.neg ? text.replace(cat.neg, " ") : text);          // 겹치는 낱말과 아니라는 말을 먼저 지우고 찾는다
  if (cat.re && cat.re.test(t)) return true;
  if (cat.kw.some((k) => t.includes(k) && !(free && (cat.soft || []).includes(k)))) return true;
  if (!cat.end) return false;
  return t.split(/[\s,.!?~()…]+/).filter(Boolean).some((tok) => { const base = stripJosa(tok); return cat.end.some((e) => base === e || (base.endsWith(e) && base.length <= 6)); });
}
const pick = (dict, text, free) => Object.keys(dict).filter((k) => hits(text, dict[k], free));
const scrub = (s) => String(s || "").replace(/01[016789][-.\s]?\d{3,4}[-.\s]?\d{4}/g, "(지움)").replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "(지움)").replace(/\s+/g, " ").trim();
// 직접 적은 글: 줄바꿈은 살리고(여섯 문단까지) 전화번호와 이메일은 지운다
const STORY_MAX = 400;
function scrubStory(t) {
  const ls = String(t || "").split(/\n+/).map(scrub).filter(Boolean);
  return [...ls.slice(0, 5), ...(ls.length > 5 ? [ls.slice(5).join(" ")] : [])].join("\n").slice(0, STORY_MAX);
}
const partKo = (r) => (!r.time && PARTS.includes(r.part) ? r.part : "");                 // 시각 없이 밤, 저녁, 아침까지만 적은 하루
const headline = (r) => r.place || (r.story ? ((t) => (t.length > 18 ? `${t.slice(0, 18).replace(/\s+\S*$/, "")}…` : t))(r.story.replace(/\s+/g, " ")) : "");       // 목록에 적는 이름
// 글에 나온 때와 곳을 미리 골라 둔다. 먼저 나온 말을 따른다
const firstIn = (text, table) => table.map(([re, v]) => [text.search(re), v]).filter(([i]) => i >= 0).sort((a, b) => a[0] - b[0]).map(([, v]) => v)[0] || "";
const PART_WORDS = [[/심야|자정|한밤/, "심야"], [/새벽/, "새벽"], [/아침|출근길|등굣길/, "아침"], [/점심|정오|한낮|대낮/, "낮"], [/오후/, "오후"], [/저녁|퇴근/, "저녁"], [/(^|\s)(어젯)?밤|막차|야간/, "밤"]];
const partsIn = (t) => PART_WORDS.map(([re, v]) => [t.search(re), v]).filter(([i]) => i >= 0).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
// 글에 적힌 시각을 읽는다: 밤 11시, 오후 3시 반, 새벽 두 시 -> ["23:00"]
const HOURS = { 한: 1, 두: 2, 세: 3, 네: 4, 다섯: 5, 여섯: 6, 일곱: 7, 여덟: 8, 아홉: 9, 열: 10, 열한: 11, 열두: 12 };
const CLOCK = /(심야|자정|새벽|아침|오전|낮|점심|오후|저녁|밤)\s*(\d{1,2}|열한|열두|열|한|두|세|네|다섯|여섯|일곱|여덟|아홉)\s*시(?!간)(?:\s*(\d{1,2})\s*분|\s*(반))?/g;
function clocksIn(t) {
  const out = [];
  for (const m of t.matchAll(CLOCK)) {
    let h = HOURS[m[2]] || Number(m[2]);
    if (!(h >= 0 && h <= 24)) continue;
    if (h < 12 && (/오후|저녁/.test(m[1]) || (/낮|점심/.test(m[1]) && h < 7) || (/밤/.test(m[1]) && h > 5))) h += 12;
    if (h === 12 && /심야|자정|새벽|밤|오전/.test(m[1])) h = 0;
    const v = `${String(h % 24).padStart(2, "0")}:${m[4] ? "30" : String(Math.min(59, Number(m[3] || 0))).padStart(2, "0")}`;
    if (!out.includes(v)) out.push(v);
  }
  return out;
}
// 글에서 읽은 때: 시각이 하나면 그 시각, 때를 이르는 말이 하나면 그 때, 여럿이면 하루 전체의 이야기
function whenIn(t) {
  const said = clocksIn(t), parts = partsIn(said.length ? t.replace(CLOCK, " ") : t), base = said.length ? partOf(hm(said[0])[0]) : parts[0];
  const whole = /하루 ?종일|온종일|(^|\s)종일/.test(t) || said.length > 1 || (said.length ? parts.some((p) => p !== base && !nearPart(p, base)) : parts.length > 1);
  return { whole, time: said[0] || "", part: parts[0] || "" };
}
const guessPlace = (t) => firstIn(t, [[/도서관|열람실/, "도서관"], [/강의실|교실/, "강의실"], [/카페(?!인)/, "카페"], [/지하철|전철/, "지하철 안"], [/정류장/, "버스 정류장"], [/버스(?!킹| ?정류장)/, "버스 안"], [/자취방|원룸|고시원/, "자취방"], [/기숙사/, "기숙사"], [/편의점/, "편의점"], [/회사|사무실/, "회사"], [/골목/, "집 앞 골목"], [/한강/, "한강"], [/학교|캠퍼스/, "학교"], [/식당/, "식당"], [/부엌/, "부엌"], [/침대/, "내 방"]]);
const hashStr = (s) => [...s].reduce((h, ch) => (h * 31 + ch.codePointAt(0)) >>> 0, 0);

// 죽고 싶다는 말이 든 글: 카드보다 도움받을 곳을 먼저 보여 준다
const needsCare = (r) => /죽고 ?싶|죽어 ?버리고 ?싶|죽었으면 ?좋겠|자살(?!골)|자해(?! ?공갈)|사라지고 ?싶|사라져 ?버리고 ?싶|없어지고 ?싶|없어졌으면 ?좋겠|살기 ?싫|그만 ?살고 ?싶|살고 ?싶지 ?않|살 ?이유가 ?없|목숨을? ?끊|생을 ?마감|(모든 ?걸|모든 ?것을|인생을?|삶을?|생을) ?끝내고 ?싶/.test(`${r.story || ""} ${r.say || ""} ${r.worry || ""} ${r.doing || ""}`);
const careHTML = `<p class="care">많이 힘든 하루였다면 혼자 견디지 않아도 됩니다. 자살예방 상담전화 <a href="tel:109">109</a>는 24시간 받습니다.</p>`;
// 카드에 덧붙이는 한 줄: 나이가 같거나 가장 가까운 사람. [이름표, 사람]
function ageLine(age, works, line) {
  if (!(age >= 20 && age <= 29) || line.age === age) return null;
  const film = works.filter((w) => w.loop).flatMap((w) => (w.ages || []).map((a) => ({ ...a, year: a.year || firstYear(w) }))), d = Math.min(...film.map((a) => Math.abs(a.n - age))), near = film.filter((a) => Math.abs(a.n - age) === d);
  return [d ? "가까운 나이" : "같은 나이", near.map((a) => `${a.year}년 ${a.who}, ${ageName(a.n)}`).join(" / ")];
}

function matchDay(rec, lines) {
  const hour = rec.time ? hm(rec.time)[0] : -1, part = rec.time ? partOf(hour) : partKo(rec);      // 하루 전체의 이야기에는 때가 없다
  const free = rec.story || "", name = (cat) => (free && cat.told) || cat.sim;
  const places = pick(PLACE, free || rec.place, !!free), items = pick(ITEM, free || rec.hold, !!free);
  const worries = pick(WORRY, free || `${rec.worry} ${rec.place} ${rec.doing || ""}`, !!free).filter((c) => !["돌봄", "피곤"].includes(c) || !PET.test(free));
  // 붙었다는 소식에는 거절하는 면접관의 말을 붙이지 않는다
  if (/(^|[^불])합격(했|이다|이라|을 했|됐|되었|이었| 통보| 문자| 전화| 연락| 소식)|(면접|시험|회사|공채|서류)[^.!?\n]{0,12}붙었|출근하라|뽑혔|채용(됐|되었)/.test(free)) { ["면접", "취업"].forEach((c) => { const i = worries.indexOf(c); if (i >= 0) worries.splice(i, 1); }); if (!worries.includes("좋음")) worries.push("좋음"); }
  if (needsCare(rec)) return { line: lines.find((l) => l.care) || lines[0], why: [] };                 // 힘든 글에는 무거운 장면도, 닮은 점도 붙이지 않는다
  const scored = lines.map((l) => {
    let s = 0;
    const why = [];
    l.worry.filter((c) => worries.includes(c)).sort((a, b) => POINT[b] - POINT[a]).slice(0, 2).forEach((w, i) => { s += i ? POINT[w] / 2 : POINT[w]; why.push(name(WORRY[w])); });
    const p = l.place.find((c) => places.includes(c));
    if (p && !why.length && l.plain) s += 1;                                            // 자리만 닮았으면 앞뒤 없이 읽히는 장면부터
    if (p) { s += p === "교회" ? 5.5 : p === "학교" ? 1.5 : 2; why.push(name(PLACE[p])); }
    if (free && l.where.split(/[\s,]+/).some((x) => x.length > 1 && free.includes(x))) s += 1.5;          // 편의점, 카페처럼 자리 이름이 글에 그대로 나올 때
    const w = Object.keys(l.words || {}).find((x) => (free || `${rec.place} ${rec.doing || ""} ${rec.worry}`).includes(x));              // 편의점, 고시원, 수리비처럼 그 사람의 하루에 나오는 말
    if (w) { s += l.words[w]; if (!why.length) why.push(`${w} 이야기`); }
    const it = l.item.find((c) => items.includes(c));
    if (it) { s += 1.5; why.push(name(ITEM[it])); }
    if (part && l.time === part) {
      s += 1.5;
      if (l.hour === hour) { s += 0.5; why.push(`같은 ${part} ${NUM[hour % 12]} 시`); } else why.push(`같은 ${part === "낮" ? "한낮" : part}`);
    } else if (part && l.time && nearPart(l.time, part)) { s += 0.5; if (!why.length) why.push("비슷한 시간대"); }
    if (rec.age && l.age && rec.age === l.age) { s += 1.5; why.push(`같은 ${l.ageText}`); }
    else if (rec.age >= 20 && rec.age <= 29 && !l.age) { s += 0.25; why.push("같은 20대"); }
    return { l, s, why, hit: l.worry.some((c) => worries.includes(c)) || !!p || !!it || !!w };
  });
  const pool = scored.some((x) => x.hit) ? scored.filter((x) => x.hit) : scored.filter((x) => x.l.plain);      // 닮은 일이 없으면 앞뒤 없이 읽히는 조용한 장면에서 고른다
  if (!pool.some((x) => x.hit) && rec.age) pool.forEach((x) => { x.s += Math.max(0, 1 - Math.abs(x.l.age - rec.age) / 10); });      // 나이가 가까운 사람부터
  const best = Math.max(...pool.map((x) => x.s)), top = pool.filter((x) => x.s === best);
  const chosen = top[hashStr(`${free}${rec.place}|${rec.doing || ""}|${rec.hold}|${rec.worry}`) % top.length];
  return { line: chosen.l, why: chosen.why.length ? chosen.why.slice(0, 4) : rec.age && (rec.age < 20 || rec.age > 29) ? [] : ["같은 20대의 하루"] };
}

/* ---------------- 원고지 ---------------- */
// 적은 말이 들어갈 자리는 빈칸으로 보인다. 숫자는 두 자씩, 문장부호는 줄 앞에 오지 않게 (원고지 쓰는 법)
const noE = (s) => (s.length > 2 ? s.replace(/(에서|에)$/, "") : s);      // 도서관에 -> 도서관
const sentenceLike = (s) => /(다|요|음|함|까)[.!?]?$/.test(s);
function dayParts(r, asking) {
  const P = [], fix = (t) => P.push({ t }), mine = (t, key) => P.push({ t, mine: true, key }), gap = (key, n) => P.push({ gap: n, key });
  const slot = (key, value, n) => (value ? mine(value, key) : gap(key, n));
  if (r.age) { mine(ageSal(r.age), "age"); fix(", "); } else if (asking === "age") { gap("age", 3); fix(" 살, "); }
  if (r.date) { mine(r.time ? `${dateKo(r.date)} ${clockKo(r.time)}` : `${dateKo(r.date)}${partKo(r) ? ` ${partKo(r)}` : ""}`, "when"); fix(". "); }
  if (r.how ? r.how === "free" : r.story) { if (P.length) fix("\n"); slot("story", r.story, 12); return P; }      // 직접 적은 글은 틀 없이 그대로 옮긴다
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
// 이모지와 말줄임표는 한 칸에 넣는다
const TOKEN = /\p{Extended_Pictographic}[\uFE0F\p{Emoji_Modifier}]?(?:\u200D\p{Extended_Pictographic}[\uFE0F\p{Emoji_Modifier}]?)*|\.{2,}|…+|\d{1,2}|[a-z]{1,2}|[\s\S]/gu;
function layCells(parts, cols) {
  const cells = [{ c: "", k: "" }];                                    // 첫 칸은 비운다
  let after = false;                                                    // 문장부호 뒤에는 한 칸을 띄지 않는다
  for (const p of parts) {
    if (p.gap) { for (let i = 0; i < p.gap; i++) cells.push({ c: "", k: "gap", key: p.key }); after = false; continue; }
    const toks = p.t.match(TOKEN) || [];
    for (const t of toks) {
      if (t === "\n") { while (cells.length % cols) cells.push({ c: "", k: "" }); cells.push({ c: "", k: "" }); after = false; continue; }   // 새 문단은 다음 줄 둘째 칸부터
      const head = cells.length % cols === 0;
      if (t === " ") { if (!head && !after) cells.push({ c: "", k: p.mine ? "mine" : "", key: p.key }); after = false; continue; }
      if (/[.,!?]/.test(t) && head) { cells[cells.length - 1].c += t; after = true; continue; }
      cells.push({ c: /^(\.{2,}|…+)$/.test(t) ? "…" : t, k: p.mine ? "mine" : "", key: p.key, dot: /^[.,]$/.test(t) });
      after = /[.,!?]/.test(t);
    }
  }
  while (cells.length % cols) cells.push({ c: "", k: "" });
  return cells;
}
function manuscriptHTML(rec, cols, { asking = "", minRows = 0 } = {}) {
  const cells = layCells(dayParts(rec, asking), cols);
  while (cells.length < minRows * cols) cells.push({ c: "", k: "" });
  const at = asking === "story" ? cells.reduce((m, c, i) => (c.key === asking && c.k === "mine" ? i : m), -1) : cells.findIndex((c) => c.key === asking);     // 직접 적을 때는 마지막 줄을 따라간다
  return { row: at < 0 ? 0 : Math.floor(at / cols), rows: cells.length / cols,
    html: `<div class="ms" style="--cols:${cols}" aria-hidden="true">${cells.map((c, i) =>
      `<i class="${[c.k, c.dot ? "dot" : "", c.key && c.key === asking && (asking !== "story" || c.k === "gap") ? "now" : "", (i + 1) % cols === 0 ? "e" : ""].filter(Boolean).join(" ")}">${esc(c.c)}</i>`).join("")}</div>` };
}
const plainDay = (rec) => dayParts(rec, "").map((p) => p.t || "").join("").trim();
const toStory = (r) => plainDay({ ...r, how: "guide", age: null, date: "" });          // 고른 말로 만든 문장을 직접 고쳐 쓸 글로 옮긴다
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
/* ---------------- 만드는 동안 기다리는 시간 ---------------- */
const WAIT_SEC = 120;                            // 실제로 만들어 보니 81초와 115초였다. 넉넉히 2분으로 알린다
const waiting = (v) => ["sending", "waking", ...BUSY].includes(v.status);
const noTime = (v) => v.status === "queued" || (!!SEATS && SEATS.paused && v.status === "approved");      // 기획자의 확인을 기다리거나 만들기가 멈춰 있으면 시간을 약속하지 않는다
function waitSec(v) {
  if (v.status === "waking") return WAIT_SEC + 60;                       // 쉬던 서버가 깨어나는 1분을 더한다
  const one = Math.max(WAIT_SEC, ((SEATS && SEATS.typical_sec) || 0) * 1.1);
  return one * (v.status === "approved" ? Math.floor((v.position || 0) / Math.max(1, (SEATS && SEATS.parallel) || 1)) + 1 : 1);
}
// 끝날 시각을 어림해 기록에 함께 둔다. 새로고침하거나 다른 화면에서 봐도 남은 시간이 이어진다
function stampWait(prev, v) {
  const p = prev || {}, base = { ...v, hush: v.hush || p.hush || false };
  if (!waiting(v) || noTime(v)) return { ...base, until: 0, total: 0 };
  const total = waitSec(v), until = Date.now() + (total - (v.status === "running" ? v.elapsed || 0 : 0)) * 1000, gap = until - (p.until || 0);
  return p.until && gap > -9000 && gap < 25000 ? { ...base, until: p.until, total: p.total } : { ...base, until, total };      // 몇 초 차이로는 숫자가 되돌아가지 않게 한다
}
const leftKo = (ms) => { const n = Math.ceil(ms / 1000), m = Math.floor(n / 60); return [m ? `${m}분` : "", n % 60 || !m ? `${n % 60}초` : ""].filter(Boolean).join(" "); };
const KEEP = "이 화면을 닫아도 계속 만들어집니다.", MAKING_NOW = "내 하루를 영상으로 만들고 있습니다";
const VIDEO_TEXT = (v) => ({
  sending: [MAKING_NOW, "하루를 보내고 있습니다. 잠시만 이대로 두세요."],
  waking: ["쉬고 있던 서버를 깨우고 있습니다", "이 화면을 닫지 말고 그대로 두세요."],
  queued: ["하루를 받았습니다", `기획자가 확인한 뒤 영상을 만들기 시작합니다. ${KEEP}`],
  approved: noTime(v) ? ["차례를 기다리고 있습니다", `영상 만들기가 잠시 멈춰 있습니다. 다시 시작하면 차례대로 만듭니다. ${KEEP}`] : [v.position ? `앞에 ${v.position}명이 있습니다` : MAKING_NOW, KEEP],
  running: [MAKING_NOW, KEEP],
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
// 걸리는 시간을 크게 적고, 시간이 가는 만큼 원고지 열두 칸이 한 글자씩 채워진다
const bigHTML = (total, late) => (late ? "<b>곧</b> <span>나옵니다</span>" : `<b>약 ${Math.max(1, Math.round(total / 60))}분</b> <span>걸립니다</span>`);
const CELL_TEXT = [..."나의하루를만들고있습니다"];
function trackHTML(v) {
  const text = VIDEO_TEXT(v);
  if (!text) return "";
  if (!waiting(v)) return `<div role="status"><h2>${esc(text[0])}</h2><p>${esc(text[1])}</p></div>`;
  return `<div class="wait-box"${v.until ? ` data-until="${v.until}" data-total="${v.total}"` : ""}><div role="status"><h2>${esc(text[0])}</h2>${v.until ? `<p class="wait-big">${bigHTML(v.total)}</p>` : ""}</div>
    ${v.until ? `<p class="wait-cells" aria-hidden="true">${CELL_TEXT.map((c) => `<i>${c}</i>`).join("")}</p><p class="wait-left" aria-hidden="true"></p>` : ""}
    <p class="wait-note">${esc(text[1])}</p></div>`;
}
function tickWait() {                            // 화면에 있는 남은 시간을 모두 맞춘다
  document.querySelectorAll("[data-until]").forEach((box) => {
    const left = Number(box.dataset.until) - Date.now(), late = left <= 0, big = box.querySelector(".wait-big");
    (box.querySelector(".wait-left") || box).textContent = late ? "거의 다 됐습니다" : `${leftKo(left)} 남았습니다`;
    const words = bigHTML(Number(box.dataset.total), late);
    if (big && big.dataset.words !== words) { big.dataset.words = words; big.innerHTML = words; }
    const n = late ? CELL_TEXT.length : Math.floor((1 - left / (box.dataset.total * 1000)) * CELL_TEXT.length);
    box.querySelectorAll(".wait-cells i").forEach((c, i) => { c.className = i < n ? "on" : i === n ? "now" : ""; });
  });
}
setInterval(tickWait, 1000);
function paintWait(box, v, html = trackHTML(v)) {           // 상태가 그대로면 다시 그리지 않고 끝날 시각만 고친다
  const key = html.replace(/ data-(until|total)="[^"]*"/g, "");
  if (box.drawn !== key) { box.drawn = key; box.innerHTML = html; }
  const t = box.querySelector("[data-until]");
  if (t && v.until) { t.dataset.until = v.until; t.dataset.total = v.total; }
  tickWait();
}

/* 만드는 동안 화면 전체에 띄우는 종이: 걸리는 시간이 한가운데에 보인다. 완성되면 바로 영상을 튼다 */
const Making = (() => {
  let dlg, rec = null, on = {}, locked = false;
  const doc = document.documentElement;
  function hide() {
    if (!dlg || !dlg.open) return;
    dlg.close();
    if (locked) doc.classList.remove("lock");
  }
  const leave = () => { if (rec && rec.video) { rec.video.hush = true; if (rec.video.id) patchMine(rec.video.id, { hush: true }); } hide(); };      // 직접 닫았으면 새로고침해도 다시 띄우지 않는다
  function build() {
    dlg = document.createElement("dialog");
    dlg.className = "making";
    dlg.setAttribute("aria-label", "영상을 만드는 중");
    dlg.innerHTML = `<button class="round m-close" type="button" data-m="close" aria-label="닫기">${ICON.close}</button>
      <div class="m-body" tabindex="-1" autofocus></div>
      <div class="m-nav"><button class="btn ink" type="button" data-m="others">기다리는 동안 다른 하루 보기</button><button class="btn line" type="button" data-m="card">내 카드 보기</button></div>`;
    document.body.append(dlg);
    dlg.addEventListener("click", (e) => {
      const b = e.target.closest("[data-m]");
      if (!b) return;
      leave();
      if (b.dataset.m !== "close" && on[b.dataset.m]) on[b.dataset.m]();
    });
    dlg.addEventListener("cancel", (e) => { e.preventDefault(); leave(); });
  }
  const paint = () => paintWait(dlg.querySelector(".m-body"), rec.video);
  return {
    show(r, handlers) {
      if (!r || !r.video || !waiting(r.video)) return;
      if (!dlg) build();
      rec = r; on = handlers;
      paint();
      if (dlg.open) return;
      dlg.showModal();
      locked = !doc.classList.contains("lock");
      doc.classList.add("lock");
    },
    update(r) {                                  // 상태가 바뀔 때마다 부른다
      if (!dlg || !dlg.open || !rec || r.id !== rec.id) return;
      rec = r;
      if (waiting(r.video)) return paint();
      hide();
      if (r.video.status === "done" && r.video.video_url && on.done) on.done(r);
    },
    leave,
    get open() { return !!dlg && dlg.open; },
  };
})();

const backHere = () => new Promise((ok) => { const f = () => { if (!document.hidden) { document.removeEventListener("visibilitychange", f); ok(); } }; document.addEventListener("visibilitychange", f); });
function pollStatus(id, onChange) {                                     // 끝날 때까지 물어본다. 돌려준 함수를 부르면 멈춘다
  let stop = false;
  (async () => {
    for (let i = 0; i < 720 && !stop; i++) {
      await Promise.race([wait(i === 0 ? 1500 : document.hidden ? 30000 : 6000), backHere()]);     // 다른 앱을 보다 돌아오면 곧바로 물어본다
      if (stop) return;
      try {
        const s = await api(`/status/${id}`);
        if (s.status === "approved" && i % 4 === 3) await loadSeats();       // 기다리는 사이에 만들기가 멈췄는지 본다
        patchMine(id, s);
        onChange(s);
        if (!BUSY.includes(s.status)) return;
      } catch (e) { if (e.status === 404) { onChange({ status: "removed" }); return; } }
    }
  })();
  return () => { stop = true; };
}

/* ---------------- 영상 속 한마디 ---------------- */
const SAY_MAX = 25;                              // 5초 안에 말할 수 있는 길이. 서버(rules.py)와 같게 둔다
const LEAN = /^(수|것|게|걸|줄|때|때는|때에|날|날에|날은|적|뿐|듯|채|채로|바|데|동안|만큼|대로|중에|뒤에|후에|전에|위에|안에|있는|있던|없는|하는|하던|되는|된|한|할|했던|및|또는)$/;        // 앞말에 기대는 낱말로는 시작하지 않는다
function shortLine(text) {                       // 한 문장을 말할 만한 길이로. 길면 문장의 끝부분을 어절 단위로 남긴다
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= SAY_MAX) return t;
  const words = t.split(" "), out = [];
  while (words.length && [words[words.length - 1], ...out].join(" ").length <= SAY_MAX) out.unshift(words.pop());
  while (out.length > 2 && LEAN.test(out[0])) out.shift();
  return out.join(" ");
}
const NOUN_GI = /(이야|얘|일|고|감|연|비행|세탁|경|장|인|향|온|열|용|위|계|무|악)기$/;             // 이야기, 일기처럼 하기가 아닌 말
function nowDoing(d) {                           // 과제하기 -> 과제하는 중이에요, 졸기 -> 조는 중이에요
  const t = d.replace(/[.!?]+$/, "");
  if (sentenceLike(t)) return `${t}.`;
  if (!/[가-힣]기$/.test(t) || NOUN_GI.test(t)) return `${t} 중이에요.`;
  const stem = t.slice(0, -1), c = stem.charCodeAt(stem.length - 1) - 0xac00;
  return `${c % 28 === 8 ? stem.slice(0, -1) + String.fromCharCode(0xac00 + c - 8) : stem}는 중이에요.`;
}
// 적은 글에서 말할 문장을 고른다: 마지막 문장부터, 많아도 셋. 마음에 걸린 일은 남에게 보이지 않기로 했으므로 쓰지 않는다
function sayIdeas(r, free) {
  const list = free ? [...sentences(scrubStory(r.story))].reverse().map(shortLine)
    : r.doing ? [`${r.place ? `${noE(scrub(r.place))}에서 ` : ""}${nowDoing(scrub(r.doing))}`, nowDoing(scrub(r.doing))] : [];
  return [...new Set(list.map((x) => x.trim()))].filter((x) => x.length > 3 && x.length <= SAY_MAX && !needsCare({ story: x })).slice(0, 3);
}

/* ---------------- 종이 ---------------- */
const TIMES = [["지금", null], ["새벽", "05:30"], ["아침", "08:30"], ["낮", "12:30"], ["오후", "16:00"], ["저녁", "19:00"], ["밤", "22:00"], ["심야", "01:00"]];
const WHOLE = "날짜만";                                     // 글에 때가 없거나 여럿일 때: 카드에 시각을 적지 않는다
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
const STARTS = ["지금 나는", "내가 있던 곳은", "손에 든 것은", "마음에 걸린 일은", "오늘 가장 오래 한 일은", "집에 가면"];      // 막힐 때 눌러서 이어 쓰는 첫마디. 소설 속 사람들을 적은 칸과 같은 말을 쓴다
const WORRIES = ["이번 달 월세", "취업 준비", "과제 마감", "엄마 전화", "연락 없는 친구", "잠이 모자람"];

function Paper(root, { data, lines, onState = () => {}, onWatch }) {
  const d = new Date(), pad = (n) => String(n).padStart(2, "0"), iso = (x) => `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`;
  const today = iso(d) >= "2026-01-01" && iso(d) <= "2026-12-31" ? iso(d) : "2026-12-31";
  const nowTime = () => { const x = new Date(); return `${pad(x.getHours())}:${pad(x.getMinutes())}`; };
  const fresh = () => ({ how: "free", story: "", chose: false, tip: "", age: null, part: WHOLE, date: today, time: "", place: "", doing: "", hold: "", look: "", worry: "", cond: "", say: "", sayAuto: true, publish: null, card: false });
  let draft = { ...fresh(), ...store.get("draft", {}) };
  if (draft.part === "지금") { draft.date = today; draft.time = nowTime(); }
  if (!draft.age) draft.age = store.get("age", null);
  let step = 0, mode = "write", current = null, open = false, depth = 0, skip = false, from = null, rolled = 0, sawVideo = null, sawTalk = null;   // depth: 종이를 연 뒤 쌓은 뒤로 가기 수
  const used = () => !!API_BASE && readMine().some((r) => r.video && ["done", "removed", "already", ...BUSY].includes(r.video.status));        // 영상은 한 사람에 한 편
  const canVideo = () => !!API_BASE && !used() && (SEATS === null || seatsOpen());                         // 자리를 아직 모르면 묻고, 보낼 때 서버가 정한다
  let replacing = null;                                                                           // 고쳐서 다시 적는 중인 기록
  const canTalk = () => canVideo() && !(SEATS && SEATS.talk === false);
  const wantsVideo = () => canVideo() && !draft.card;
  const free = () => draft.how !== "guide";
  const sayStep = () => (canTalk() && !draft.card ? ["say"] : []);
  const steps = () => (free() ? ["story", "when", ...(canVideo() ? ["look", ...sayStep(), "done"] : [])] : ["age", "place", "doing", ...(canVideo() ? ["look", ...sayStep()] : []), "worry", "done"]);
  const last = () => step === steps().length - 1;
  const save = () => store.set("draft", draft);
  const chips = (list, on, name) => `<div class="chips">${list.map((t) => `<button type="button" class="chip" data-${name}="${esc(t)}" aria-pressed="${on(t)}">${esc(t)}</button>`).join("")}</div>`;
  const field = (key, label, ph, max, next = "next") => `<label class="sr" for="f-${key}">${esc(label)}</label>
    <input class="field" id="f-${key}" data-f="${key}" value="${esc(draft[key])}" maxlength="${max}" placeholder="${esc(ph)}" autocomplete="off" enterkeyhint="${next}">`;

  const agePick = () => `<div class="cells ten" role="group" aria-label="나이">${Array.from({ length: 10 }, (_, i) => `<button type="button" data-age="${20 + i}" aria-pressed="${draft.age === 20 + i}">${20 + i}</button>`).join("")}</div>
      <p class="answer" id="age-answer" role="status">${draft.age ? esc(sameAge(draft.age, data.works).text) : ""}</p>
      <div class="other"><label for="f-age">20대가 아니라면</label><input class="field small" id="f-age" type="number" inputmode="numeric" min="10" max="99" value="${draft.age && (draft.age < 20 || draft.age > 29) ? draft.age : ""}" placeholder="나이"></div>`;
  const whenPick = () => `<div class="cells eight" role="group" aria-label="때">${TIMES.map(([t]) => `<button type="button" data-part="${t}" aria-pressed="${draft.part === t}">${t}</button>`).join("")}</div>
      <div class="when-row"><input class="field" id="f-date" type="date" aria-label="날짜" min="2026-01-01" max="2026-12-31" value="${draft.date}"><input class="field" id="f-time" type="time" aria-label="시각" value="${draft.time}"></div>
      <div class="chips"><button type="button" class="chip" data-part="${WHOLE}" aria-pressed="${draft.part === WHOLE}">시각 없이 날짜만</button></div>`;
  // 전시의 물음을 관람객에게도 돌려준다: 소설 속 사람의 조건과 나의 조건을 카드에 나란히 적는다
  const condPick = () => `<h3>${esc(data.exhibition.condAsk || "그 하루를 만든 조건이 있었나요?")}</h3><p class="hint">${esc(data.exhibition.condHint || "")} 비워 두어도 됩니다.</p>${field("cond", "그 하루를 만든 조건", "예: 왕복 세 시간 통학", 60, "done")}`;
  const cardHint = () => `<p class="hint">${esc(used() ? "영상은 한 사람이 한 편씩 만들 수 있습니다. " : seatText(true))}가장 가까운 소설 속 하루를 찾아 원문 한 줄과 함께 카드로 드립니다. 적은 내용은 이 ${HERE}에만 남습니다.</p>`;
  const toFree = () => '<p class="swap"><button type="button" class="link" data-act="to-free">내 문장으로 직접 적기</button></p>';

  const VIEW = {
    story: () => `<h2><label for="f-story">나의 하루를 적어 주세요</label></h2><p class="hint">한 문장이어도 되고, 오늘이 아니어도 됩니다.</p>
      <textarea class="field story" id="f-story" data-f="story" maxlength="${STORY_MAX}" rows="5" autocomplete="off" placeholder="막차를 기다리는 정류장. 이어폰은 방전됐고 손에는 식은 커피가 있다. 내일이 면접인데 아직 셔츠를 못 다렸다.">${esc(draft.story)}</textarea>
      <p class="count" id="story-count">${countText()}</p>
      <h3>막히면 눌러서 이어 써 보세요</h3><div class="chips">${STARTS.map((t) => `<button type="button" class="chip" data-start="${esc(t)}">${esc(t)}</button>`).join("")}</div>
      <p class="swap"><button type="button" class="link" data-act="to-guide">쓰기 어려우면 질문에 답하며 적기</button></p>`,
    when: () => `<h2>언제의 하루인가요?</h2>${needsCare(draft) ? careHTML : ""}${draft.tip ? `<p class="hint">${esc(draft.tip)}</p>` : ""}
      ${whenPick()}
      ${canVideo() ? `<h3>어디에 있었나요?</h3>${field("place", "있던 곳", "영상의 배경이 됩니다", 30)}` : ""}
      <h3>몇 살인가요?</h3><p class="hint">소설 속에서 나이가 같은 사람을 찾아 드립니다. 옛 작품의 나이는 세는나이일 수 있습니다. 비워 두어도 됩니다.</p>${agePick()}
      ${condPick()}
      ${last() ? `<div class="end">${cardHint()}</div>` : ""}`,
    age: () => `<h2>몇 살인가요?</h2><p class="hint">소설 속에서 나이가 같은 사람을 찾아 드립니다. 옛 작품의 나이는 세는나이일 수 있습니다.</p>
      ${agePick()}${toFree()}`,
    place: () => `<h2>어느 때, 어디에 있었나요?</h2><p class="hint">오늘이 아니어도 됩니다. 기억나는 한 장면이면 됩니다.</p>
      ${whenPick()}
      ${field("place", "있던 곳", "있던 곳", 30)}${chips(PLACES, (t) => draft.place === t, "place")}`,
    doing: () => `<h2>무엇을 하고 있었나요?</h2>
      ${field("doing", "하던 일", "하던 일", 40)}${chips(DOINGS.find(([re]) => re.test(draft.place || " "))[1], (t) => draft.doing === t, "doing")}
      <h3>손에 든 것이 있었나요?</h3>${field("hold", "손에 든 것", "없으면 비워 두세요", 30)}${chips(HOLDS, (t) => draft.hold === t, "hold")}`,
    look: () => `<h2>영상 속 나는 어떤 모습인가요?</h2><p class="hint">사진은 받지 않습니다. 적은 모습은 영상을 만드는 데만 쓰고 공개하지 않습니다.</p>
      ${field("look", "나의 모습", "고르거나 직접 적어 주세요", 60)}
      ${[["사람", [...LOOKS[0], ...LOOKS[2]]], ["머리", LOOKS[1]], ["옷", LOOKS[3]], ["옷 색", LOOKS[4]]].map(([name, row]) => `<div class="pick" role="group" aria-label="${name}"><span>${name}</span><div class="chips">${row.map((t) =>
        `<button type="button" class="chip${SWATCH[t] ? " dye" : ""}" data-look="${t}" aria-pressed="${lookSet().has(t)}"${SWATCH[t] ? ` aria-label="${t}" title="${t}" style="--dye:${SWATCH[t]}"` : ""}>${SWATCH[t] ? "" : t.replace(/ ?머리$/, "")}</button>`).join("")}</div></div>`).join("")}
      <p><button type="button" class="link" data-act="card-only">영상 없이 원문 카드만 받을게요</button></p>`,
    say: () => {
      const ideas = sayIdeas(draft, free());
      return `<h2><label for="f-say">영상 속 나는 뭐라고 말하나요?</label></h2><p class="hint">영상 속 인물이 이 말을 소리 내어 합니다. ${ideas.length ? "적은 글에서 골라 두었으니 마음대로 고쳐 쓰세요. " : ""}5초 영상이라 ${SAY_MAX}자까지 말할 수 있습니다.</p>
      <input class="field" id="f-say" data-f="say" value="${esc(draft.say)}" maxlength="${SAY_MAX}" placeholder="내일이 마감인데, 아직 첫 줄이에요." autocomplete="off" enterkeyhint="next">
      <p class="count" id="say-count">${draft.say.length}자 / ${SAY_MAX}자</p>
      ${ideas.length > 1 ? `<h3>적은 글에서 고르기</h3>${chips(ideas, (t) => draft.say === t, "say")}` : ""}
      <p><button type="button" class="link" data-act="mute">말없이 만들기</button></p>`;
    },
    worry: () => `<h2>마음에 걸린 일이 있었나요?</h2><p class="hint">${API_BASE ? "다른 관람객에게는 보이지 않습니다." : `이 ${HERE}에만 남습니다.`} 적지 않아도 됩니다.</p>
      ${field("worry", "마음에 걸린 일", "마음에 걸린 일", 80, "done")}${chips(WORRIES, (t) => draft.worry === t, "worry")}${condPick()}`,
    done: () => `<h2>${wantsVideo() ? "이 하루로 영상을 만들까요?" : "이 하루로 카드를 만들까요?"}</h2>
      ${wantsVideo() ? `<fieldset class="publish"><legend>완성된 영상을 어디에 둘까요?</legend>
        <label><input type="radio" name="publish" value="yes"${draft.publish === true ? " checked" : ""}><span><b>오늘의 하루들에 걸기</b>${free() ? `영상과 시각, 있던 곳, 적은 글${draft.say ? ", 한마디" : ""}이` : `영상과 시각, 있던 곳, 하던 일, 손에 든 것${draft.say ? ", 한마디" : ""}이`} 이 사이트와 전시장 화면에 나옵니다.</span></label>
        <label><input type="radio" name="publish" value="no"${draft.publish === false ? " checked" : ""}><span><b>나만 보기</b>영상 주소를 아는 사람만 볼 수 있습니다.</span></label></fieldset>
        <dl class="d-sum">${canTalk() ? `<div><dt>영상 속 말</dt><dd>${esc(draft.say || "없음")}</dd></div>` : ""}<div><dt>걸리는 시간</dt><dd><b>약 ${Math.round(waitSec({ status: "running" }) / 60)}분</b></dd></div></dl>
        ${SEATS && !SEATS.live ? '<p class="hint">지금은 시험 운영 중이라 내 하루 대신 시험 영상이 나옵니다.</p>' : ""}
        <details class="p-more"><summary>적은 내용을 이렇게 씁니다</summary>
          <p>이름, 연락처, 사진은 받지 않습니다. 나이와 그 하루를 만든 조건은 이 ${HERE} 안에서만 씁니다.</p>
          ${free() ? "<p>적은 글 전체와 나의 모습, 한마디, 때와 곳을 AI 영상 서비스(힉스필드)로 보내 영상을 만듭니다. 이름처럼 누구인지 알 수 있는 말은 빼 주세요.</p>" : `<p>나의 모습, 한마디, 때와 곳, 하던 일, 손에 든 것은 AI 영상 서비스(힉스필드)로 보내 영상을 만듭니다.</p>
          <p>마음에 걸린 일은 우리 서버에서 영상의 분위기를 고르는 데만 쓰고, AI 영상 서비스로 보내지 않습니다.</p>`}
          <p>전시를 운영하는 기획자는 관리 화면에서 적은 문장을 볼 수 있습니다.</p>
          <p>영상은 언제든 공개를 끄거나 지울 수 있습니다. 지우면 적은 문장도 서버에서 지워집니다.</p></details>`
    : `${cardHint()}
      ${draft.card && canVideo() ? '<p><button type="button" class="link" data-act="with-video">영상도 만들게요</button></p>' : ""}`}
      ${free() ? "" : '<p class="swap"><button type="button" class="link" data-act="to-free">이 문장을 직접 고쳐 쓰기</button></p>'}`,
  };
  const NEXT = () => (last() ? (wantsVideo() ? "영상 만들기" : "원문 카드 받기") : steps()[step] === "say" && !draft.say ? "말없이 만들기" : (steps()[step] === "worry" && !draft.worry) || (steps()[step] === "age" && !draft.age) ? "건너뛰기" : "다음");

  /* 직접 적기 */
  function countSay() { $("say-count").textContent = `${draft.say.length}자 / ${SAY_MAX}자`; }
  function countText() { return `${draft.story.length}자 / ${STORY_MAX}자`; }
  const josaRo = (t) => (batchim(t) ? "으로" : "로");
  function startWith(t) {                          // 첫마디를 글 끝에 잇는다. 쓰지 않은 첫마디가 남아 있으면 바꾼다
    const ta = $("f-story"), stem = STARTS.reduce((v, x) => (v.endsWith(`${x} `) ? v.slice(0, -x.length - 1) : v), ta.value).replace(/ +$/, "");
    const v = `${stem}${!stem || stem.endsWith("\n") ? "" : /[.!?…,]$/.test(stem) ? " " : ". "}${t} `;
    if (v.length > STORY_MAX) return;
    ta.value = draft.story = v;
    ta.focus(); ta.setSelectionRange(v.length, v.length); ta.scrollTop = ta.scrollHeight;
  }
  function setPart(p) {
    const t = p === WHOLE ? "" : (TIMES.find((x) => x[0] === p) || [p, p])[1];                  // 밤을 고르면 밤까지만 적고, 시각은 직접 적을 때만 넣는다
    draft.part = p; draft.time = p === "지금" ? nowTime() : /^\d/.test(p) ? p : "";
    // 오늘 아직 오지 않은 시각을 고르면 어제의 일로 본다
    draft.date = t && t > nowTime() ? iso(new Date(new Date(`${today}T12:00:00`).getTime() - 864e5)) : today;
    if (draft.date < "2026-01-01") draft.date = "2026-01-01";
  }
  function readStory() {                           // 글을 다 쓰고 넘어갈 때 때와 곳을 미리 고른다. 직접 고른 값은 건드리지 않는다
    if (!draft.chose) {
      const { whole, time, part } = whenIn(draft.story);
      const tell = (x) => `글에 나온 말을 보고 ${x}${josaRo(x)} 골라 두었습니다. 다르면 바꿔 주세요.`;
      if (whole) { draft.tip = "글에 때가 여럿 나와서 날짜만 적어 두었습니다. 다르면 바꿔 주세요."; setPart(WHOLE); }
      else if (time) { draft.tip = tell(clockKo(time)); setPart(time); draft.part = ""; }
      else if (part) { draft.tip = tell(part); setPart(part); }
      else if (/(^|[.!?…\n]\s*)지금 /.test(draft.story)) { draft.tip = ""; setPart("지금"); }      // 지금은, 지금까지는 적는 순간이 아니다
      else { draft.tip = "글에 때가 없어서 날짜만 적어 두었습니다. 넣고 싶으면 골라 주세요."; setPart(WHOLE); }
    }
    if (!draft.place) draft.place = guessPlace(draft.story);
  }
  const rewind = () => { if (open && depth > 1) { skip = true; history.go(1 - depth); depth = 1; } };          // 질문마다 쌓인 뒤로 가기를 지운다
  function swap(how) {
    if (how === "free" && !draft.story.trim() && (draft.place || draft.doing)) draft.story = toStory(draft).slice(0, STORY_MAX);
    if (how === "free" && ![WHOLE, "지금"].includes(draft.part)) draft.chose = true;
    if (how === "guide" && !draft.chose) setPart("지금");
    draft.how = how; step = 0; rewind(); save(); renderWrite(true);
  }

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
    sawVideo = canVideo(); sawTalk = canTalk();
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
    const m = manuscriptHTML(draft, cols, { asking: ["look", "say", "done", "when"].includes(key) ? "" : key, minRows: 3 });
    const top = key === "done" || key === "when" ? 0 : key === "story" ? Math.max(0, m.row - 2) : key === "look" || key === "say" ? m.rows - 3 : Math.max(0, Math.min(m.row - (key === "age" ? 0 : 1), m.rows - 3));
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
    if (key === "story" && !scrubStory(draft.story)) { say("한 문장이라도 적어 주세요."); $("f-story").focus(); return false; }
    if (key === "when" && wantsVideo() && !scrub(draft.place)) { say("있던 곳을 적어 주세요. 영상의 배경이 됩니다."); return false; }
    if (key === "place" && !scrub(draft.place)) { say("있던 곳을 고르거나 적어 주세요."); return false; }
    if (key === "doing" && !scrub(draft.doing)) { say("하던 일을 고르거나 적어 주세요."); return false; }
    if (key === "look" && !draft.card && !scrub(draft.look)) { say("모습을 하나 이상 고르거나, 아래에서 원문 카드만 받기를 눌러 주세요."); return false; }
    if (key === "done" && wantsVideo() && draft.publish === null) { say("완성된 영상을 어디에 둘지 골라 주세요."); return false; }
    return true;
  }
  function forward() {
    if (!valid()) return;
    if (steps()[step] === "story") readStory();
    if (last()) { save(); return submit(); }
    step += 1;
    if (steps()[step] === "say" && draft.sayAuto) draft.say = sayIdeas(draft, free())[0] || "";      // 직접 고치기 전까지는 적은 글을 따라간다
    save();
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
    if (t.dataset.f) { draft[t.dataset.f] = t.value; if (t.dataset.f === "look") draft.card = false; if (t.dataset.f === "say") draft.sayAuto = false; syncChips(); say(""); }
    if (t.id === "f-age") { const n = parseInt(t.value, 10); draft.age = n >= 10 && n <= 99 ? n : null; paintAge(); }
    if (t.id === "f-story") $("story-count").textContent = countText();
    if (t.id === "f-say") countSay();
    if (t.id === "f-date" && t.value) { draft.date = t.value; draft.part = ""; draft.chose = true; syncChips(); }
    if (t.id === "f-time" && t.value) { draft.time = t.value; draft.part = ""; draft.chose = true; syncChips(); }
    if (t.name === "publish") { draft.publish = t.value === "yes"; say(""); }
    if ($("w-next")) $("w-next").textContent = NEXT();
    drawMs(); save();
  });
  function syncChips() {
    root.querySelectorAll(".chip, [data-part]").forEach((c) => {
      const [k, v] = Object.entries(c.dataset)[0];
      if (k === "start") return;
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
    else if (s.start) { startWith(s.start); $("story-count").textContent = countText(); say(""); }
    else if (s.part) {
      setPart(s.part); draft.chose = true;
      $("f-time").value = draft.time; $("f-date").value = draft.date; syncChips();
    } else if (s.say) { draft.say = s.say; draft.sayAuto = false; $("f-say").value = s.say; countSay(); syncChips(); say(""); }
    else if (s.look) { toggleLook(s.look); $("f-look").value = draft.look; syncChips(); say(""); }
    else if (["place", "doing", "hold", "worry"].some((k) => s[k])) {
      const k = ["place", "doing", "hold", "worry"].find((x) => s[x]);
      draft[k] = draft[k] === s[k] ? "" : s[k]; $(`f-${k}`).value = draft[k]; syncChips(); say("");
    } else if (s.act === "back") return back();
    else if (s.act === "close") return api_.close();
    else if (s.act === "to-free") return swap("free");
    else if (s.act === "to-guide") return swap("guide");
    else if (s.act === "card-only") { draft.card = true; return forward(); }
    else if (s.act === "mute") { draft.say = ""; draft.sayAuto = false; return forward(); }
    else if (s.act === "with-video") { draft.card = false; step = steps().indexOf(scrub(draft.look) ? "done" : "look"); return renderWrite(true); }
    else if (s.act) return act(s.act, b);
    if (s.look) draft.card = false;
    if ($("w-next")) $("w-next").textContent = NEXT();
    if (mode === "write") { drawMs(); save(); }
  });

  /* ---------- 다 적은 뒤 ---------- */
  function submit() {
    const said = free() ? { story: scrubStory(draft.story), place: wantsVideo() ? noE(scrub(draft.place)) : "", doing: "", hold: "", worry: "" }
      : { place: noE(scrub(draft.place)), doing: scrub(draft.doing), hold: scrub(draft.hold), worry: scrub(draft.worry) };
    const rec = { id: Date.now(), date: draft.date, time: draft.time, part: partKo(draft), ...said,
      age: draft.age, cond: scrub(draft.cond), appearance: wantsVideo() ? scrub(draft.look) : "", say: wantsVideo() && canTalk() ? scrub(draft.say) : "", sayAuto: draft.sayAuto, consent: wantsVideo() && draft.publish === true };
    const m = matchDay(rec, lines);
    rec.lineId = m.line.id; rec.why = m.why; rec.same = needsCare(rec) ? null : ageLine(rec.age, data.works, m.line);
    const list = readMine().filter((x) => x.id !== replacing);
    replacing = null;
    list.unshift(rec);
    rec.stored = writeMine(list);
    if (free()) draft = { ...fresh(), age: draft.age, look: draft.look, card: draft.card };
    store.set("draft", { ...draft, publish: null });
    show(rec);
    if (rec.appearance) requestVideo(rec);
    onState(api_.state());
  }
  function updateMine(rec) {
    const list = readMine(), i = list.findIndex((x) => x.id === rec.id);
    if (i >= 0) { list[i] = rec; writeMine(list); }
  }
  const sentTime = (rec) => rec.time || (TIMES.find((x) => x[0] === rec.part) || [])[1] || "12:00";
  // 만드는 동안 띄우는 큰 화면의 단추와, 완성되었을 때 할 일
  const hold = {
    others: () => { if (open) api_.close(); if (onWatch) onWatch(); },
    card: () => api_.open("mine"),
    done: (rec) => {
      const g = { id: rec.video.id, video_url: rec.video.video_url, dry_run: rec.video.dry_run, day_time: sentTime(rec), place: rec.place, story: rec.story, doing: rec.doing, holding: rec.hold === "빈손" ? "" : rec.hold, say: rec.say, mine: true };
      Viewer.open([visitorItem(g, lines.find((x) => x.id === rec.lineId), { turn: true, nextLabel: "내 카드 보기", onNext: () => { closeLayer(); setTimeout(() => api_.open("mine"), 80); } })]);
    },
  };
  async function requestVideo(rec) {
    const set = (v) => { rec.video = stampWait(rec.video, v); updateMine(rec); paintVideo(rec); Making.update(rec); onState(api_.state()); };
    rec.video = null;
    set({ status: "sending" });
    Making.show(rec, hold);
    const body = { story: rec.story || "", say: rec.say || "", device_id: deviceId(), code: entryCode(), appearance: rec.appearance, day_date: rec.date, day_time: sentTime(rec), place: rec.place, doing: rec.doing,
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
      rec.video = stampWait(rec.video, { ...rec.video, ...v });
      if (rec.video.id) patchMine(rec.video.id, { until: rec.video.until, total: rec.video.total });
      if (current && current.id === rec.id) { current.video = rec.video; paintVideo(current); }
      Making.update(rec);
      if (!BUSY.includes(v.status)) { polling.delete(id); loadSeats(); }
      onState(api_.state(), v.status === "done" ? rec : null);
    });
  }

  function show(rec, focus = true) {
    mode = "mine"; current = rec;
    rewind();                                    // 다 적었으니 질문으로 되돌아가지 않게 한다
    const l = lines.find((x) => x.id === rec.lineId), w = data.works.find((x) => x.id === l.work);
    root.innerHTML = `<div class="w r">
      <div class="w-top"><button type="button" class="round only-sheet" data-act="close" aria-label="닫기">${ICON.close}</button></div>
      <div class="r-video" id="r-video" hidden></div>
      ${needsCare(rec) ? careHTML : ""}<article class="card" id="card" tabindex="-1"><div id="card-ms"></div><p class="sr">${esc(plainDay(rec))}</p>
        <div class="card-pair">${pairHTML(l)}
          <dl>${rec.why.length ? `<div><dt>닮은 점</dt><dd>${esc(rec.why.join(", "))}</dd></div>` : ""}${rec.same ? `<div><dt>${esc(rec.same[0])}</dt><dd>${esc(rec.same[1])}</dd></div>` : ""}<div><dt>${esc(l.person)}의 조건</dt><dd>${esc(l.diff)} <span class="src">(${esc(l.diffSrc)})</span></dd></div>${rec.cond ? `<div><dt>나의 조건</dt><dd>${esc(rec.cond)}</dd></div>` : ""}</dl></div></article>
      <div class="r-actions"><button type="button" class="btn ink" data-act="save">카드를 이미지로 저장</button>
        ${w && w.video ? `<button type="button" class="btn line" data-act="person" data-id="${esc(w.id)}">${esc(l.person)}의 하루 보기</button>` : ""}</div>
      <p class="hint" id="card-note" role="status">${rec.stored ? `카드는 이 ${HERE}에 남아 있습니다.` : ""}${rec.worry || rec.cond ? " 저장한 이미지에는 적은 내용이 모두 들어 있습니다." : ""}</p>
      <div class="r-list" id="r-list"></div>
      <p class="after">${(rec.video || rec.appearance) && API_BASE ? "" : '<button type="button" class="link" data-act="rewrite">이 하루 고쳐 적기</button>'}<button type="button" class="link" data-act="again">하루 하나 더 적기</button></p></div>`;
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
      box.drawn = "";
      box.innerHTML = `<div class="frame still">${clipHTML(v.video_url, rec.say)}</div>
        <h2>${v.public ? "오늘의 하루들에 걸렸습니다" : "내 하루가 영상이 되었습니다"}</h2><p>${v.public ? "이 사이트와 전시장 화면에 나옵니다." : "주소를 아는 사람만 볼 수 있습니다."}${v.dry_run ? " 지금은 시험 영상입니다." : ""}</p>
        <div class="r-actions"><button type="button" class="btn ink" data-act="share">영상 주소 보내기</button><a class="btn line" href="day.html#${esc(v.id)}">공개 바꾸기, 지우기</a></div><p class="hint" id="share-note" role="status"></p>`;
      return;
    }
    const again = ["failed", "rejected"].includes(v.status), resend = v.status === "offline";
    paintWait(box, v, `${trackHTML(v)}${again || resend ? `<div class="r-actions"><button type="button" class="btn ink" data-act="${resend ? "resend" : "fix"}">${resend ? "다시 보내기" : "고쳐서 다시 적기"}</button></div>` : ""}
      ${BUSY.includes(v.status) && onWatch ? '<div class="r-actions only-sheet"><button type="button" class="btn line" data-act="watch">기다리는 동안 다른 하루 보기</button></div>' : ""}`);
  }
  function paintList() {
    const list = readMine().filter((r) => r.id !== current.id), box = $("r-list");
    box.innerHTML = list.length ? `<h3>이 ${HERE}에 남긴 다른 하루</h3><ul>${list.map((r) => {
      const l = lines.find((x) => x.id === r.lineId);
      return `<li><button type="button" class="r-open" data-act="open" data-id="${r.id}"><b>${esc(`${r.time ? `${clock(r.time)} ` : partKo(r) ? `${partKo(r)} ` : ""}${headline(r)}`)}</b><span>${esc(dateKo(r.date))}${l ? `, ${esc(l.person)}의 하루와 가까움` : ""}</span></button><button type="button" class="link" data-act="drop" data-id="${r.id}">지우기</button></li>`;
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
    if (a === "fix" || a === "again" || a === "rewrite") {
      if (a === "again") { replacing = null; draft = { ...fresh(), how: draft.how, age: draft.age, look: draft.look, card: draft.card }; if (!free()) setPart("지금"); }
      else replacing = current.id;                 // 고쳐 적거나 만들지 못한 기록은 새로 적은 하루로 바꾼다
      if (a === "rewrite" || (a === "fix" && current.story)) draft = { ...fresh(), story: current.story || toStory(current).slice(0, STORY_MAX), chose: true, part: current.time ? "" : current.part || WHOLE, date: current.date, time: current.time, place: current.place || "", age: current.age, cond: current.cond || "", look: current.appearance || draft.look, say: current.say || "", sayAuto: current.sayAuto !== false, card: a === "rewrite" && draft.card };
      mode = "write"; step = a === "fix" && !free() ? steps().indexOf("doing") : a === "again" && !free() ? 1 : 0; save(); renderWrite(true);
    }
    if (a === "open") { const r = readMine().find((x) => x.id === Number(b.dataset.id)); if (r) { r.stored = true; show(r); } }
    if (a === "drop") { writeMine(readMine().filter((x) => x.id !== Number(b.dataset.id))); paintList(); }
  }

  /* ---------- 열고 닫기 (컴퓨터에서는 오른쪽에 늘 펼쳐져 있다) ---------- */
  const api_ = {
    open(which = "write") {
      const st = api_.state(), last = st.going || st.done || readMine()[0];        // 영상이 있는 하루를 먼저 보여 준다
      if (which === "mine" && last) { last.stored = true; if (!current || current.id !== last.id || mode !== "mine") show(last, false); }
      else if (which === "write") {
        if (draft.part === "지금") { draft.date = today; draft.time = nowTime(); }
        if (mode !== "write") { mode = "write"; step = 0; replacing = null; }
        renderWrite();
      }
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
        if (Making.open) { Making.leave(); history.pushState({ paper: 0 }, ""); return "keep"; }       // 만드는 중 화면만 닫고 카드로 돌아간다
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
    refresh() { if (mode === "write" && (sawVideo !== canVideo() || sawTalk !== canTalk())) { const y = root.scrollTop; renderWrite(); root.scrollTop = y; } },   // 영상 자리가 열리거나 닫혔을 때만 다시 그린다
    resume() {
      if (!API_BASE) return;
      readMine().filter((r) => r.video && r.video.id && BUSY.includes(r.video.status)).slice(0, 3).forEach(poll);
      const { going } = api_.state();
      if (going && !going.video.hush) Making.show(going, hold);
    },
    making() { const { going } = api_.state(); if (going) Making.show(going, hold); },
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
  // 보내던 중에 화면을 새로 연 기록은 보냈는지 알 수 없으므로 다시 보낼 수 있게 한다. 이미 받은 하루면 서버가 이어서 알려 준다
  { const list = readMine(), lost = list.filter((r) => r.video && !r.video.id && ["sending", "waking"].includes(r.video.status)); lost.forEach((r) => { r.video = { status: "offline" }; }); if (lost.length) writeMine(list); }
  renderWrite();
  fit();
  return api_;
}

/* ---------------- 카드를 1080x1350 이미지로 저장 (글이 길면 1080x1920) ---------------- */
async function saveCardImage(rec, l) {
  const W = 1080, X = 72, IN = W - X * 2, SERIF = '"Noto Serif KR", "Nanum Myeongjo", AppleMyungjo, serif', SANS = '-apple-system, "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif';
  const INK = "#1b2733", INK2 = "#56626f", BLUE = "#3b5d78", LINE = "rgba(104,136,161,0.75)";
  const who = `${l.year} ${l.book} ${l.person}, ${l.ageText}`;
  if (document.fonts && document.fonts.load) {
    try { await document.fonts.load(`600 40px "Noto Serif KR"`, plainDay(rec) + who + l.quote + "그들도 우리와 같은 나이였다 나의 하루 가장 가까운 소설 속 하루"); } catch (e) { /* 기본 글꼴로 그린다 */ }
  }
  const c = document.createElement("canvas");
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
    y += rows * cell + (rows - 1) * gapY + 76;
    const add = (t, font, color, lh, x = X) => { for (const ln of wrap(t, font, IN - (x - X))) { ops.push({ t: ln, font, color, x, y }); y += lh; } };
    add("가장 가까운 소설 속 하루", `500 26px ${SANS}`, BLUE, 48);
    add(who, `600 34px ${SERIF}`, INK, 68);
    add(l.quote, `600 ${q}px ${SERIF}`, INK, Math.round(q * 1.68));
    y += 12;
    add(`원문: ${l.src}`, `400 23px ${SANS}`, INK2, 40);
    y += 18;
    const pair = (k, v) => {                                             // 이름표는 왼쪽에, 글은 오른쪽에 가지런히
      ops.push({ t: k, font: `600 25px ${SANS}`, color: BLUE, x: X, y });
      add(v, `400 27px ${SANS}`, INK, 42, X + 196);
    };
    if (rec.why.length) pair("닮은 점", rec.why.join(", "));
    if (rec.same) pair(rec.same[0], rec.same[1]);
    y += 6; pair(`${l.person}의 조건`, l.diff);
    add(`출처: ${l.diffSrc}`, `400 21px ${SANS}`, INK2, 40, X + 196);
    if (rec.cond) { y += 4; pair("나의 조건", rec.cond); }
    return { ops, y };
  };
  let p, H = 1350;
  const FIT = [[14, 42], [15, 38], [16, 34], [18, 31], [20, 28], [22, 26]];
  for (H of [1350, 1920]) {                                             // 글이 길면 휴대폰 화면 비율(9:16)로 늘린다
    for (const [cols, q] of FIT) { p = plan(cols, q); if (p.y <= H - 88) break; }
    if (p.y <= H - 88) break;
  }
  H = Math.max(H, Math.ceil(p.y + 88));
  c.width = W; c.height = H;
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
