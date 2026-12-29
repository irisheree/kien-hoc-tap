/* Thanh chuyển nhanh & đồng bộ giao diện Sáng/Tối hệ sinh thái Kiến Học Tập — dùng chung cho Trung · Anh · Pháp */
(function () {
  var THEME_KEY = 'kht_theme';
  function getTheme() {
    try {
      var v = localStorage.getItem(THEME_KEY) || localStorage.getItem('kht_hub_theme');
      return v === 'dark' ? 'dark' : 'light';
    } catch (e) {
      return 'light';
    }
  }
  function applyTheme(t, broadcast) {
    var mode = t === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = mode;
    try {
      localStorage.setItem(THEME_KEY, mode);
      localStorage.setItem('kht_hub_theme', mode);
    } catch (e) {}
    var tb = document.getElementById('kht-eco-theme');
    if (tb) {
      tb.textContent = mode === 'dark' ? '🌙 Tối' : '☀️ Sáng';
      tb.title = 'Đổi giao diện Sáng / Tối cho cả hệ sinh thái Kiến Học Tập';
    }
    if (broadcast) {
      try { window.dispatchEvent(new CustomEvent('kht-theme-change', { detail: mode })); } catch (e) {}
    }
  }

  // Áp dụng ngay trước khi trang vẽ để tránh nháy sai chế độ Sáng/Tối
  applyTheme(getTheme(), false);

  window.KHT_THEME = {
    get: getTheme,
    set: function (t) { applyTheme(t, true); },
    toggle: function () { applyTheme(getTheme() === 'dark' ? 'light' : 'dark', true); }
  };

  window.addEventListener('storage', function (e) {
    if (e.key === THEME_KEY || e.key === 'kht_hub_theme') applyTheme(getTheme(), true);
  });

  if (document.getElementById('kht-eco-bar')) return;
  var p = location.pathname || '/';
  var cur = p.indexOf('/kien-hoc-hanyu') === 0 ? 'zh'
    : p.indexOf('/kien-hoc-english') === 0 ? 'en'
    : p.indexOf('/kien-hoc-french') === 0 ? 'fr'
    : 'hub';

  var items = [
    { id: 'hub', label: 'Kiến Học Tập', short: 'Tổng quan', icon: '🐜', href: '/kien-hoc-tap/' },
    { id: 'zh', label: 'Tiếng Trung', short: 'Trung', icon: '🇨🇳', href: '/kien-hoc-hanyu/' },
    { id: 'en', label: 'Tiếng Anh', short: 'Anh', icon: '🇬🇧', href: '/kien-hoc-english/' },
    { id: 'fr', label: 'Tiếng Pháp', short: 'Pháp', icon: '🇫🇷', href: '/kien-hoc-french/' }
  ];

  var style = document.createElement('style');
  style.id = 'kht-eco-style';
  style.textContent =
    '#kht-eco-bar{background:#0b3b49;color:#e6f4f7;font-family:"Be Vietnam Pro",system-ui,-apple-system,sans-serif;font-size:13px;line-height:1.2;border-bottom:1px solid rgba(255,255,255,.12);position:relative;z-index:100}' +
    '#kht-eco-bar .kht-eco-in{max-width:1120px;margin:0 auto;padding:6px 12px;display:flex;align-items:center;justify-content:space-between;gap:8px;overflow-x:auto;scrollbar-width:none}' +
    '#kht-eco-bar .kht-eco-in::-webkit-scrollbar{display:none}' +
    '#kht-eco-bar .kht-eco-links{display:flex;align-items:center;gap:6px;flex-shrink:0}' +
    '#kht-eco-bar a{display:inline-flex;align-items:center;gap:5px;padding:5px 11px;border-radius:999px;color:#cfe8ee;text-decoration:none;font-weight:600;white-space:nowrap;transition:background .15s,color .15s}' +
    '#kht-eco-bar a:hover{background:rgba(255,255,255,.12);color:#fff}' +
    '#kht-eco-bar a.active{background:#0ea5a4;color:#fff;box-shadow:0 1px 4px rgba(0,0,0,.18)}' +
    '#kht-eco-bar .kht-eco-short{display:none}' +
    '#kht-eco-bar .kht-eco-theme{margin-left:auto;flex-shrink:0;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.1);color:#e6f4f7;border-radius:999px;padding:4px 10px;font:600 12px/1.2 inherit;cursor:pointer;white-space:nowrap}' +
    '#kht-eco-bar .kht-eco-theme:hover{background:rgba(255,255,255,.2)}' +
    '@media(max-width:640px){#kht-eco-bar .kht-eco-full{display:none}#kht-eco-bar .kht-eco-short{display:inline}#kht-eco-bar a{padding:5px 9px;font-size:12.5px}#kht-eco-bar .kht-eco-theme{padding:4px 8px;font-size:11.5px}}';
  document.head.appendChild(style);

  var bar = document.createElement('nav');
  bar.id = 'kht-eco-bar';
  bar.setAttribute('aria-label', 'Hệ sinh thái Kiến Học Tập');
  var showThemeBtn = cur === 'en'; // Hub và Pháp đã có nút ☀️/🌙 riêng trên header; Tiếng Anh dùng nút ngay trên thanh này
  bar.innerHTML =
    '<div class="kht-eco-in"><div class="kht-eco-links">' +
    items.map(function (it) {
      return '<a href="' + it.href + '"' + (it.id === cur ? ' class="active" aria-current="page"' : '') + '>' +
        '<span aria-hidden="true">' + it.icon + '</span>' +
        '<span class="kht-eco-full">' + it.label + '</span>' +
        '<span class="kht-eco-short">' + it.short + '</span></a>';
    }).join('') +
    '</div>' +
    (showThemeBtn ? '<button type="button" class="kht-eco-theme" id="kht-eco-theme"></button>' : '') +
    '</div>';

  function mount() {
    if (document.body && !document.getElementById('kht-eco-bar')) {
      document.body.insertBefore(bar, document.body.firstChild);
      var tb = document.getElementById('kht-eco-theme');
      if (tb) {
        tb.onclick = function () { window.KHT_THEME.toggle(); };
        applyTheme(getTheme(), false);
      }
    }
  }
  if (document.body) mount();
  else document.addEventListener('DOMContentLoaded', mount);
})();
