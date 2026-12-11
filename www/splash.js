/*!
 * UTL Splash Screen — اتحاد نقابات العاملين في النقل والسياحة وخدماتها في العراق
 * الاستخدام: <script src="splash.js"></script> داخل <head>
 * الصور في المجلد logo/ بجانب هذا الملف.
 *
 * إعدادات اختيارية (أحدها يكفي):
 *   <script src="splash.js" data-duration="6800" data-redirect="index.html" data-path="logo/"></script>
 *   أو قبل تحميل الملف:  window.UTL_SPLASH = { duration: 6800, redirect: '', path: 'logo/' };
 *
 * الحدث عند الانتهاء:  window.addEventListener('splash:done', ...)
 */
(function () {
  'use strict';
  if (window.__utlSplash) return;
  window.__utlSplash = true;

  var cs = document.currentScript;
  var cfg = { duration: 6800, redirect: '', path: '', once: false };
  var user = window.UTL_SPLASH || {};
  for (var k in user) cfg[k] = user[k];
  if (cs) {
    if (cs.dataset.duration) cfg.duration = +cs.dataset.duration;
    if (cs.dataset.redirect) cfg.redirect = cs.dataset.redirect;
    if (cs.dataset.path) cfg.path = cs.dataset.path;
    if (cs.dataset.once) cfg.once = true;
  }
  // once: يظهر مرة واحدة فقط عند فتح التطبيق (لا يتكرر عند إعادة تحميل الصفحة)
  if (cfg.once) {
    try {
      if (sessionStorage.getItem('utl-splash-shown')) {
        setTimeout(function () { window.dispatchEvent(new Event('splash:done')); }, 0);
        return;
      }
      sessionStorage.setItem('utl-splash-shown', '1');
    } catch (e) {}
  }
  if (!cfg.path) cfg.path = (cs && cs.src ? cs.src.replace(/[^\/]*$/, '') : '') + 'logo/';
  if (cfg.path.slice(-1) !== '/') cfg.path += '/';

  var CSS = '\
html.utl-lock,html.utl-lock body{overflow:hidden!important}\
#utl-splash{--s:min(50vw,30vh,250px);--ease:cubic-bezier(.16,1,.3,1);--back:cubic-bezier(.34,1.45,.64,1);\
position:fixed;inset:0;z-index:2147483647;background:#000;color:#fff;direction:rtl;\
font-family:"Cairo","Segoe UI",Tahoma,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;\
gap:clamp(18px,3.5vh,30px);padding:env(safe-area-inset-top) 20px calc(env(safe-area-inset-bottom) + 6vh);\
transition:opacity .9s ease,transform .9s ease,visibility .9s}\
#utl-splash *{margin:0;padding:0;box-sizing:border-box;animation-play-state:paused}\
#utl-splash.go *{animation-play-state:running}\
#utl-splash.out{opacity:0;transform:scale(1.05);visibility:hidden}\
#utl-splash .logo{position:relative;width:var(--s);aspect-ratio:600/606;animation:utlPush 7s .1s var(--ease) both,utlFloat 5s 4.2s ease-in-out infinite}\
#utl-splash .logo img{position:absolute;inset:0;width:100%;height:100%;display:block;will-change:transform,opacity;-webkit-user-drag:none;user-select:none}\
#utl-splash .ring{animation:utlRing 2.2s .25s var(--ease) both,utlGlint 7s 4.6s ease-in-out infinite}\
#utl-splash .bar{animation:utlBar 1.1s var(--back) both,utlGlint 7s ease-in-out infinite}\
#utl-splash .b3{animation-delay:1s,4.9s}#utl-splash .b2{animation-delay:1.15s,4.8s}\
#utl-splash .b1{animation-delay:1.3s,4.7s}#utl-splash .b0{animation-delay:1.45s,4.6s}\
#utl-splash .w0{animation:utlWL 1.3s 2s var(--back) both,utlGlint 7s 5s ease-in-out infinite}\
#utl-splash .w1{animation:utlWR 1.3s 2.1s var(--back) both,utlGlint 7s 5.1s ease-in-out infinite}\
#utl-splash .text{text-align:center;opacity:0;transform:translateY(16px);animation:utlRise 1.1s 2.8s var(--ease) forwards}\
#utl-splash h1{font-size:clamp(12px,3.4vw,16px);font-weight:700;line-height:1.7;color:rgba(255,255,255,.92)}\
#utl-splash p{font-size:clamp(7px,2vw,9px);color:rgba(246,207,107,.7);margin:4px auto 0;font-weight:500;direction:ltr;letter-spacing:.8px;max-width:min(78vw,300px);line-height:1.5}\
#utl-splash .loader{position:relative;width:38px;height:38px;margin:18px auto 0;opacity:0;animation:utlRise 1s 2.9s var(--ease) forwards}\
#utl-splash .loader i{position:absolute;inset:0;transform:rotate(calc(var(--i)*36deg))}\
#utl-splash .loader b{position:absolute;top:0;left:50%;width:4px;height:4px;margin-left:-2px;border-radius:50%;background:#E3A61B;animation:utlDot 1.4s calc(var(--i)*-.14s) ease-in-out infinite}\
@keyframes utlPush{from{transform:scale(.9)}to{transform:scale(1)}}\
@keyframes utlFloat{50%{transform:translateY(-7px) scale(1.012)}}\
@keyframes utlRing{from{opacity:0;transform:rotate(-40deg) scale(1.18);filter:blur(14px)}60%{filter:blur(0)}to{opacity:1;transform:none;filter:blur(0)}}\
@keyframes utlBar{from{opacity:0;transform:translateY(-46px) scaleX(.5);filter:blur(6px)}to{opacity:1;transform:none;filter:blur(0)}}\
@keyframes utlWL{from{opacity:0;transform:translateX(-26%) scale(.7)}to{opacity:1;transform:none}}\
@keyframes utlWR{from{opacity:0;transform:translateX(26%) scale(.7)}to{opacity:1;transform:none}}\
@keyframes utlGlint{0%,78%,100%{filter:brightness(1)}88%{filter:brightness(1.45)}}\
@keyframes utlRise{to{opacity:1;transform:none}}\
@keyframes utlDot{0%{opacity:1;transform:scale(1.35);background:#fff3c8;box-shadow:0 0 8px rgba(246,207,107,.9)}55%,100%{opacity:.15;transform:scale(.55);background:#E3A61B;box-shadow:none}}\
@media (prefers-reduced-motion:reduce){#utl-splash *{animation-duration:.01s!important;animation-delay:0s!important;animation-iteration-count:1!important}}';

  var LAYERS = [['ring', 'ring'], ['bar b3', 'bar3'], ['bar b2', 'bar2'], ['bar b1', 'bar1'], ['bar b0', 'bar0'], ['w0', 'wheel0'], ['w1', 'wheel1']];

  var style = document.createElement('style');
  style.id = 'utl-splash-style';
  style.textContent = CSS;
  (document.head || document.documentElement).appendChild(style);

  var font = document.createElement('link');
  font.rel = 'stylesheet';
  font.href = 'https://fonts.googleapis.com/css2?family=Cairo:wght@500;700&display=swap';
  (document.head || document.documentElement).appendChild(font);

  var imgs = LAYERS.map(function (l) {
    return '<img class="' + l[0] + '" alt="" draggable="false" src="' + cfg.path + l[1] + '.png">';
  }).join('');
  var dots = '';
  for (var i = 0; i < 10; i++) dots += '<i style="--i:' + i + '"><b></b></i>';

  var el = document.createElement('div');
  el.id = 'utl-splash';
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', 'اتحاد نقابات العاملين في النقل والسياحة وخدماتها في العراق');
  el.innerHTML =
    '<div class="logo">' + imgs + '</div>' +
    '<div class="text"><h1>اتحاد نقابات العاملين في النقل<br>والسياحة وخدماتها في العراق</h1>' +
    '<p>FEDERATION OF TRADE UNIONS OF TRANSPORT, TOURISM &amp; SERVICES WORKERS IN IRAQ</p>' +
    '<div class="loader" aria-hidden="true">' + dots + '</div></div>';

  document.documentElement.classList.add('utl-lock');
  document.documentElement.appendChild(el);

  var finished = false;
  function finish() {
    if (finished) return;
    finished = true;
    el.classList.add('out');
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
      if (style.parentNode) style.parentNode.removeChild(style);
      document.documentElement.classList.remove('utl-lock');
      window.dispatchEvent(new Event('splash:done'));
      if (cfg.redirect) location.replace(cfg.redirect);
    }, 900);
  }

  // ابدأ الحركة بعد تحميل كل صور الشعار (أو بعد 4 ثوانٍ كحد أقصى)
  var started = false;
  function start() {
    if (started) return;
    started = true;
    el.classList.add('go');
    setTimeout(finish, cfg.duration);
  }
  var nodes = el.querySelectorAll('img'), left = nodes.length;
  function one() { if (--left <= 0) start(); }
  Array.prototype.forEach.call(nodes, function (im) {
    if (im.complete) one();
    else { im.addEventListener('load', one); im.addEventListener('error', one); }
  });
  setTimeout(start, 4000);

  window.UTLSplash = { hide: finish };
})();
