// 방문자 수와 대략적인 접속 지역만 센다 (구글 애널리틱스). 적은 글, 영상 번호, 입장 코드는 보내지 않는다. 상영관과 QR 안내판에는 넣지 않는다
if (location.hostname === "exhibition-20s.onrender.com") {
  const ID = "G-TB75TH7XDL", s = document.createElement("script");
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag("js", new Date());
  gtag("config", ID, { page_location: location.origin + location.pathname, allow_google_signals: false, allow_ad_personalization_signals: false });
  s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${ID}`;
  document.head.append(s);
}
