// 방문자 수와 대략적인 접속 지역만 센다 (구글 애널리틱스). 적은 글, 영상 번호, 입장 코드는 보내지 않는다. 상영관과 QR 안내판에는 넣지 않는다
// 기획자 기기는 주소 뒤에 ?me=1 을 붙여 한 번 열면 그 뒤로 세지 않는다. ?me=0 이면 다시 센다
const notCounted = (() => {
  const KEY = "exhibit20s.notCounted", q = new URLSearchParams(location.search), me = q.get("me");
  try {
    if (me === "1" || me === "0") {
      if (me === "1") localStorage.setItem(KEY, "1"); else localStorage.removeItem(KEY);
      const ok = (localStorage.getItem(KEY) === "1") === (me === "1");
      q.delete("me");
      history.replaceState(history.state, "", location.pathname + (q.toString() ? `?${q}` : "") + location.hash);
      const n = document.createElement("p");
      n.setAttribute("role", "status");
      n.style.cssText = "position:fixed;z-index:99;top:calc(16px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);width:max-content;max-width:calc(100vw - 32px);margin:0;padding:14px 18px;border-radius:10px;background:#f3ede1;color:#1c2731;font:700 16px/1.5 sans-serif;word-break:keep-all;box-shadow:0 2px 18px rgba(0,0,0,.45)";
      n.textContent = !ok ? "이 브라우저에는 설정을 저장하지 못했습니다" : me === "1" ? "이제 이 브라우저의 접속은 방문자 수에서 빠집니다" : "이제 이 브라우저의 접속도 방문자 수에 셉니다";
      document.body.append(n);
      setTimeout(() => n.remove(), 6000);
    }
    return localStorage.getItem(KEY) === "1";
  } catch { return false; }
})();
if (location.hostname === "exhibition-20s.onrender.com" && !notCounted) {
  const ID = "G-TB75TH7XDL", s = document.createElement("script");
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag("js", new Date());
  gtag("config", ID, { page_location: location.origin + location.pathname, allow_google_signals: false, allow_ad_personalization_signals: false });
  s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${ID}`;
  document.head.append(s);
}
