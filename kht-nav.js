/* Thanh chuyển nhanh hệ sinh thái Kiến Học Tập — dùng chung cho Trung · Anh · Pháp */
(function () {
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
    '#kht-eco-bar .kht-eco-tag{font-size:11.5px;color:#99c7d1;white-space:nowrap;margin-left:auto}' +
    '@media(max-width:640px){#kht-eco-bar .kht-eco-full{display:none}#kht-eco-bar .kht-eco-short{display:inline}#kht-eco-bar .kht-eco-tag{display:none}#kht-eco-bar a{padding:5px 9px;font-size:12.5px}}';
  document.head.appendChild(style);

  var bar = document.createElement('nav');
  bar.id = 'kht-eco-bar';
  bar.setAttribute('aria-label', 'Hệ sinh thái Kiến Học Tập');
  bar.innerHTML =
    '<div class="kht-eco-in"><div class="kht-eco-links">' +
    items.map(function (it) {
      return '<a href="' + it.href + '"' + (it.id === cur ? ' class="active" aria-current="page"' : '') + '>' +
        '<span aria-hidden="true">' + it.icon + '</span>' +
        '<span class="kht-eco-full">' + it.label + '</span>' +
        '<span class="kht-eco-short">' + it.short + '</span></a>';
    }).join('') +
    '</div><span class="kht-eco-tag">Tiến độ đồng bộ chung</span></div>';

  function mount() {
    if (document.body && !document.getElementById('kht-eco-bar')) {
      document.body.insertBefore(bar, document.body.firstChild);
    }
  }
  if (document.body) mount();
  else document.addEventListener('DOMContentLoaded', mount);
})();
