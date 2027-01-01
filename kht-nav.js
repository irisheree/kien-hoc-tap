/* Thanh đầu trang chung Kiến Học Tập: Logo + Kiến Học Tập + ☁️ Đồng bộ + ☀️/🌙 Sáng-Tối + chuyển 4 trang + khóa mật khẩu 1 lần/thiết bị */
(function () {
  var THEME_KEY = 'kht_theme';
  var LOCK_KEY = 'kht_unlock_v1';
  var PASS_HASH = '1ecd6f1a3631fabc6888fd2fc2501e5ebd72e66469a9fd974c0b2215882e18ce';
  var SYNC_KEY = 'kht_hub_sync';
  var DEFAULT_SHEET_URL = 'https://script.google.com/macros/s/AKfycby9hWUcb8_nu5NGMP-eUPSuAPNsTsRSYKBT8gTN5KK42ONPUQ2XKeP5fEXTdz2gg4sH_Q/exec';
  var SKIP_KEYS = { kht_dong_bo: 1, khe_dong_bo: 1, khe_sheet_url: 1, phap_dong_bo: 1, kh_dong_bo: 1, kht_hub_sync: 1, kht_unlock_v1: 1 };
  var MAX_VAL = 2e6;

  var p = location.pathname || '/';
  var cur = p.indexOf('/kien-hoc-hanyu') === 0 ? 'zh'
    : p.indexOf('/kien-hoc-english') === 0 ? 'en'
    : p.indexOf('/kien-hoc-french') === 0 ? 'fr'
    : 'hub';

  document.documentElement.dataset.khtApp = cur;

  function getSheetUrl() {
    return (window.KHT_SHEET_URL || window.KHE_SHEET_URL || DEFAULT_SHEET_URL || '').trim();
  }
  function getTheme() {
    try {
      var v = localStorage.getItem(THEME_KEY) || localStorage.getItem('kht_hub_theme');
      return v === 'dark' ? 'dark' : 'light';
    } catch (e) {
      return 'light';
    }
  }
  function syncThemeColorMeta(mode) {
    var col = mode === 'dark' ? '#081c22' : '#0b3b49';
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    if (metas.length) {
      metas.forEach(function (m) { m.setAttribute('content', col); });
    } else if (document.head) {
      var m = document.createElement('meta');
      m.name = 'theme-color';
      m.content = col;
      document.head.appendChild(m);
    }
  }
  function applyTheme(t, broadcast) {
    var mode = t === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = mode;
    syncThemeColorMeta(mode);
    try {
      localStorage.setItem(THEME_KEY, mode);
      localStorage.setItem('kht_hub_theme', mode);
    } catch (e) {}
    var tb = document.getElementById('kht-eco-theme');
    if (tb) {
      tb.textContent = mode === 'dark' ? '🌙' : '☀️';
      tb.title = mode === 'dark' ? 'Đang bật chế độ Tối (bấm để sang Sáng)' : 'Đang bật chế độ Sáng (bấm để sang Tối)';
      tb.setAttribute('aria-label', tb.title);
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

  /* ---------- Khóa mật khẩu 1 lần duy nhất cho mỗi thiết bị ---------- */
  function isUnlocked() {
    try { return localStorage.getItem(LOCK_KEY) === PASS_HASH; } catch (e) { return false; }
  }
  function sha256Hex(str) {
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      return window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str)).then(function (buf) {
        return Array.from(new Uint8Array(buf)).map(function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
      });
    }
    var K = [1116352408,1899447441,3049323471,3921009573,961987163,1508970993,2453635748,2870763221,3624381080,310598401,607225278,1426881987,1925078388,2162078206,2614888103,3248222580,3835390401,4022224774,264347078,604807628,770255983,1249150122,1555081692,1996064986,2554220882,2821834349,2952996808,3210313671,3336571891,3584528711,113926993,338241895,666307205,773529912,1294757372,1396182291,1695183700,1986661051,2177026350,2456956037,2730485921,2820302411,3259730800,3345764771,3516065817,3600352804,4094571909,275423344,430227734,506948616,659060556,883997877,958139571,1322822218,1537002063,1747873779,1955562222,2024104815,2227730452,2361852424,2428436474,2756734187,3204031479,3329325298];
    var bytes = unescape(encodeURIComponent(str)), words = [], bitLen = bytes.length * 8;
    for (var i = 0; i < bytes.length; i++) words[i >> 2] |= bytes.charCodeAt(i) << (24 - (i % 4) * 8);
    words[bitLen >> 5] |= 0x80 << (24 - bitLen % 32);
    words[((bitLen + 64 >> 9) << 4) + 15] = bitLen;
    var H = [1779033703,3144134277,1013904242,2773480762,1359893119,2600822924,528734635,1541459225], W = [];
    for (var j = 0; j < words.length; j += 16) {
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (var t = 0; t < 64; t++) {
        if (t < 16) W[t] = words[j + t] | 0;
        else {
          var s0 = ((W[t-15]>>>7)|(W[t-15]<<25)) ^ ((W[t-15]>>>18)|(W[t-15]<<14)) ^ (W[t-15]>>>3);
          var s1 = ((W[t-2]>>>17)|(W[t-2]<<15)) ^ ((W[t-2]>>>19)|(W[t-2]<<13)) ^ (W[t-2]>>>10);
          W[t] = (W[t-16] + s0 + W[t-7] + s1) | 0;
        }
        var S1 = ((e>>>6)|(e<<26)) ^ ((e>>>11)|(e<<21)) ^ ((e>>>25)|(e<<7));
        var ch = (e & f) ^ (~e & g);
        var temp1 = (h + S1 + ch + K[t] + W[t]) | 0;
        var S0 = ((a>>>2)|(a<<30)) ^ ((a>>>13)|(a<<19)) ^ ((a>>>22)|(a<<10));
        var maj = (a & b) ^ (a & c) ^ (b & c);
        var temp2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + temp1) | 0; d = c; c = b; b = a; a = (temp1 + temp2) | 0;
      }
      H[0]=(H[0]+a)|0; H[1]=(H[1]+b)|0; H[2]=(H[2]+c)|0; H[3]=(H[3]+d)|0;
      H[4]=(H[4]+e)|0; H[5]=(H[5]+f)|0; H[6]=(H[6]+g)|0; H[7]=(H[7]+h)|0;
    }
    return Promise.resolve(H.map(function (x) { return ('00000000' + (x >>> 0).toString(16)).slice(-8); }).join(''));
  }

  function removeLock() {
    document.documentElement.classList.remove('kht-locked');
    var el = document.getElementById('kht-lock');
    if (el) el.remove();
  }

  function mountLock() {
    if (isUnlocked() || document.getElementById('kht-lock')) return;
    document.documentElement.classList.add('kht-locked');
    var wrap = document.createElement('div');
    wrap.id = 'kht-lock';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-label', 'Nhập mật khẩu Kiến Học Tập');
    wrap.innerHTML =
      '<form class="kht-lock-card" id="kht-lock-form" autocomplete="off">' +
      '<div class="kht-lock-ico" aria-hidden="true"><img src="/kien-hoc-tap/logo-kien.png" alt="" width="56" height="56" style="border-radius:16px"></div>' +
      '<h2>Kiến Học Tập</h2>' +
      '<p>Nhập mật khẩu để mở trên thiết bị này.<br>Chỉ cần nhập <b>1 lần duy nhất</b>.</p>' +
      '<div class="kht-lock-field">' +
      '<input id="kht-lock-in" type="password" placeholder="Nhập mật khẩu…" autocomplete="current-password" required autofocus>' +
      '<button type="button" class="kht-lock-eye" id="kht-lock-eye" aria-label="Hiện mật khẩu">👁️</button>' +
      '</div>' +
      '<p class="kht-lock-err" id="kht-lock-err" role="alert"></p>' +
      '<button type="submit" class="kht-lock-go" id="kht-lock-go">Mở khóa</button>' +
      '</form>';
    document.body.appendChild(wrap);
    var inp = document.getElementById('kht-lock-in');
    var eye = document.getElementById('kht-lock-eye');
    var err = document.getElementById('kht-lock-err');
    var form = document.getElementById('kht-lock-form');
    if (eye && inp) {
      eye.onclick = function () {
        var show = inp.type === 'password';
        inp.type = show ? 'text' : 'password';
        eye.textContent = show ? '🙈' : '👁️';
        eye.setAttribute('aria-label', show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
        inp.focus();
      };
    }
    if (form && inp) {
      form.onsubmit = function (ev) {
        ev.preventDefault();
        var val = (inp.value || '').trim();
        if (!val) return;
        err.textContent = '';
        sha256Hex(val).then(function (hex) {
          if (hex === PASS_HASH) {
            try { localStorage.setItem(LOCK_KEY, PASS_HASH); } catch (e) {}
            removeLock();
          } else {
            err.textContent = 'Mật khẩu chưa đúng, bạn kiểm tra lại nhé.';
            inp.select();
          }
        });
      };
      setTimeout(function () { try { inp.focus(); } catch (e) {} }, 60);
    }
  }

  if (!isUnlocked()) document.documentElement.classList.add('kht-locked');

  /* ---------- Đồng bộ đám mây dùng chung ngay trên thanh đầu trang ---------- */
  function readJ(k, fb) { try { return JSON.parse(localStorage.getItem(k)) || fb; } catch (e) { return fb; } }
  function writeJ(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function isAppKey(k) {
    if (!k || SKIP_KEYS[k]) return false;
    return k.indexOf('kht_') === 0 || k.indexOf('phap-') === 0 || k.indexOf('kh-') === 0;
  }
  function collectLocal() {
    var du = {}, ks = [];
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (isAppKey(k)) ks.push(k);
    }
    ks.sort();
    for (var j = 0; j < ks.length; j++) {
      var v = localStorage.getItem(ks[j]);
      if (v && v.length < MAX_VAL) du[ks[j]] = v;
    }
    return du;
  }
  function hashDu(du) {
    var s = JSON.stringify(du), h = 0;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
    return h + ':' + s.length;
  }
  function fmtTime(t) {
    var d = new Date(t);
    var p2 = function (n) { return n < 10 ? '0' + n : String(n); };
    return p2(d.getHours()) + ':' + p2(d.getMinutes()) + ' ' + p2(d.getDate()) + '/' + p2(d.getMonth() + 1) + '/' + d.getFullYear();
  }
  function deviceName() {
    var u = navigator.userAgent;
    return (/Android/.test(u) ? 'Android' : /iPhone|iPad/.test(u) ? 'iPhone/iPad' : /Windows/.test(u) ? 'Windows' : /Mac/.test(u) ? 'Mac' : 'Máy khác') +
      ' · ' + (/Edg\//.test(u) ? 'Edge' : /Chrome\//.test(u) ? 'Chrome' : /Firefox\//.test(u) ? 'Firefox' : /Safari\//.test(u) ? 'Safari' : 'Trình duyệt');
  }
  function fetchRemote(cb) {
    var u = getSheetUrl();
    if (!u) return cb(null, 'Chưa cấu hình Google Apps Script.');
    fetch(u + (u.indexOf('?') < 0 ? '?' : '&') + 'lay=tien-do', { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (o) { cb(o); }, function () { cb(null, 'Không tải được dữ liệu từ Google Drive.'); });
  }
  var ecoPushing = false;
  function pushAll(cb) {
    var u = getSheetUrl();
    if (!u) return cb(false, 'Chưa cấu hình Google Apps Script.');
    if (ecoPushing) return cb(false, 'Đang đồng bộ, chờ một chút…');
    var localDu = collectLocal();
    if (!Object.keys(localDu).length) return cb(false, 'Chưa có dữ liệu học nào trên máy này.');
    ecoPushing = true;
    var van = hashDu(localDu);
    fetchRemote(function (remote, err) {
      if (!remote && err) {
        ecoPushing = false;
        return cb(false, 'Không kết nối được Drive để gộp dữ liệu — chưa ghi đè.');
      }
      var merged = remote && remote.co && remote.du ? Object.assign({}, remote.du) : {};
      Object.keys(localDu).forEach(function (k) { merged[k] = localDu[k]; });
      fetch(u, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ loai: 'tien-do', luc: new Date().toISOString(), may: deviceName(), ghiChu: 'Kiến Học Tập (3 môn)', du: merged })
      }).then(function () {
        ecoPushing = false;
        writeJ(SYNC_KEY, { luc: Date.now(), van: van });
        paintSyncDot();
        cb(true);
      }, function () {
        ecoPushing = false;
        cb(false, 'Không gửi được — kiểm tra mạng rồi thử lại.');
      });
    });
  }
  function applyRemote(o) {
    var du = (o && o.du) || {};
    Object.keys(du).forEach(function (k) {
      if (isAppKey(k)) {
        try { localStorage.setItem(k, du[k]); } catch (e) {}
      }
    });
    writeJ(SYNC_KEY, { luc: Date.now(), van: hashDu(collectLocal()) });
    location.reload();
  }
  function exportBackup() {
    var d = new Date();
    var p2 = function (n) { return n < 10 ? '0' + n : String(n); };
    var ymd = d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
    var blob = new Blob([JSON.stringify({ app: 'Kiến Học Tập', exportedAt: d.toISOString(), data: collectLocal() }, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'kien-hoc-tap-backup-' + ymd + '.json';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }
  function paintSyncDot() {
    var btn = document.getElementById('kht-eco-sync');
    if (!btn) return;
    var st = readJ(SYNC_KEY, {});
    var localDu = collectLocal();
    var dirty = Object.keys(localDu).length > 0 && st.van && st.van !== hashDu(localDu);
    btn.classList.toggle('dirty', !!dirty);
  }
  function renderSyncPop(msg) {
    var pop = document.getElementById('kht-eco-pop');
    if (!pop) return;
    var st = readJ(SYNC_KEY, {});
    pop.innerHTML =
      '<h4>☁️ Sao lưu &amp; Đồng bộ 3 môn</h4>' +
      '<p>' + (st.luc ? 'Gần nhất: <b>' + fmtTime(st.luc) + '</b>' : 'Dùng chung Google Drive cho Trung · Anh · Pháp.') + '</p>' +
      '<div class="kht-ep-btns">' +
        '<button type="button" class="kht-ep-main" id="khtEpPush">☁️ Lưu tiến độ lên Drive</button>' +
        '<button type="button" id="khtEpPull">⬇️ Tải tiến độ về máy này</button>' +
        '<button type="button" id="khtEpExp">💾 Tải file sao lưu .json</button>' +
      '</div>' +
      (msg ? '<div class="kht-ep-msg">' + msg + '</div>' : '');

    document.getElementById('khtEpPush').onclick = function () {
      this.disabled = true; this.textContent = 'Đang lưu…';
      pushAll(function (ok, err) { renderSyncPop(ok ? '✅ Đã lưu tiến độ cả 3 môn lên Drive.' : '⚠️ ' + err); });
    };
    document.getElementById('khtEpPull').onclick = function () {
      var btn = this; btn.disabled = true; btn.textContent = 'Đang kiểm tra…';
      fetchRemote(function (o, err) {
        if (!o) return renderSyncPop('⚠️ ' + err);
        if (!o.co || !o.du) return renderSyncPop('Chưa có bản lưu nào trên Drive.');
        var ks = Object.keys(o.du);
        var tags = [
          ks.some(function (k) { return k.indexOf('kht_') === 0; }) && 'Trung',
          ks.some(function (k) { return k.indexOf('kh-') === 0; }) && 'Anh',
          ks.some(function (k) { return k.indexOf('phap-') === 0; }) && 'Pháp'
        ].filter(Boolean).join(' · ') || 'Dữ liệu học';
        pop.insertAdjacentHTML('beforeend',
          '<div class="kht-ep-cfm"><p>Bản lưu lúc <b>' + fmtTime(o.luc) + '</b> (' + (o.may || 'máy khác') + ')<br>Gồm: <b>' + tags + '</b>.</p>' +
          '<button type="button" class="kht-ep-main" id="khtEpYes">Đồng ý tải về</button></div>');
        btn.remove();
        document.getElementById('khtEpYes').onclick = function () { applyRemote(o); };
      });
    };
    document.getElementById('khtEpExp').onclick = exportBackup;
  }

  window.addEventListener('storage', function (e) {
    if (e.key === THEME_KEY || e.key === 'kht_hub_theme') applyTheme(getTheme(), true);
    if (e.key === LOCK_KEY && isUnlocked()) removeLock();
    paintSyncDot();
  });

  if (document.getElementById('kht-eco-bar')) return;

  var items = [
    { id: 'hub', label: 'Tổng quan', icon: '🏠', href: '/kien-hoc-tap/' },
    { id: 'zh', label: 'Trung', icon: '🇨🇳', href: '/kien-hoc-hanyu/' },
    { id: 'en', label: 'Anh', icon: '🇬🇧', href: '/kien-hoc-english/' },
    { id: 'fr', label: 'Pháp', icon: '🇫🇷', href: '/kien-hoc-french/' }
  ];

  var accentMap = { hub: '#0ea5a4', zh: '#0ea5a4', en: '#e0643b', fr: '#1b6ca8' };
  var activeBg = accentMap[cur] || '#0ea5a4';

  var style = document.createElement('style');
  style.id = 'kht-eco-style';
  style.textContent =
    'html.kht-locked{overflow:hidden!important}' +
    '#kht-lock{position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;padding:20px;background:#f3f8f9;color:#0f2a33;font-family:"Be Vietnam Pro",system-ui,-apple-system,sans-serif}' +
    ':root[data-theme=dark] #kht-lock{background:#081c22;color:#eaf6f8}' +
    '#kht-lock .kht-lock-card{width:min(380px,100%);background:#fff;border:1.5px solid #d5e6ea;border-radius:24px;padding:28px 24px;text-align:center;box-shadow:0 16px 40px rgba(11,59,73,.14)}' +
    ':root[data-theme=dark] #kht-lock .kht-lock-card{background:#0f2a33;border-color:#1e4653;box-shadow:0 16px 40px rgba(0,0,0,.45)}' +
    '#kht-lock .kht-lock-ico{line-height:1;margin-bottom:10px}' +
    '#kht-lock h2{margin:0 0 8px;font:800 22px/1.2 "Be Vietnam Pro",system-ui,sans-serif;color:#0b3b49}' +
    ':root[data-theme=dark] #kht-lock h2{color:#5eead4}' +
    '#kht-lock p{margin:0 0 18px;font-size:14px;line-height:1.5;color:#52707a}' +
    ':root[data-theme=dark] #kht-lock p{color:#93b5bf}' +
    '#kht-lock .kht-lock-field{display:flex;gap:8px;align-items:center}' +
    '#kht-lock input{flex:1;min-width:0;min-height:48px;padding:10px 14px;border:1.5px solid #d5e6ea;border-radius:14px;background:#f3f8f9;color:inherit;font:600 16px/1.2 inherit;box-sizing:border-box}' +
    ':root[data-theme=dark] #kht-lock input{background:#153641;border-color:#1e4653}' +
    '#kht-lock input:focus{outline:3px solid rgba(14,165,164,.35);outline-offset:1px;border-color:#0ea5a4}' +
    '#kht-lock .kht-lock-eye{flex:none;width:48px;height:48px;border:1.5px solid #d5e6ea;border-radius:14px;background:#f3f8f9;font-size:18px;cursor:pointer}' +
    ':root[data-theme=dark] #kht-lock .kht-lock-eye{background:#153641;border-color:#1e4653}' +
    '#kht-lock .kht-lock-err{min-height:20px;margin:10px 0 8px;font-size:13.5px;font-weight:600;color:#e0643b}' +
    ':root[data-theme=dark] #kht-lock .kht-lock-err{color:#f08057}' +
    '#kht-lock .kht-lock-go{width:100%;min-height:48px;border:0;border-radius:14px;background:#0d7c86;color:#fff;font:700 16px/1 inherit;cursor:pointer;box-shadow:0 4px 0 #095962}' +
    '#kht-lock .kht-lock-go:active{transform:translateY(2px);box-shadow:0 2px 0 #095962}' +

    /* Unified Top Header Bar */
    '#kht-eco-bar{background:#0b3b49;color:#e6f4f7;font-family:"Be Vietnam Pro",system-ui,-apple-system,sans-serif;border-bottom:1px solid rgba(255,255,255,.12);position:sticky;top:0;z-index:120}' +
    '#kht-eco-bar .kht-eco-in{max-width:1120px;margin:0 auto;padding:8px 14px;display:flex;align-items:center;gap:12px;flex-wrap:nowrap}' +
    '#kht-eco-bar .kht-eco-brand{display:inline-flex;align-items:center;gap:8px;color:#fff;text-decoration:none;font-weight:800;font-size:15px;letter-spacing:-.01em;white-space:nowrap;flex-shrink:0}' +
    '#kht-eco-bar .kht-eco-brand img{width:28px;height:28px;border-radius:8px;object-fit:cover;border:1px solid rgba(255,255,255,.25);flex-shrink:0}' +
    '#kht-eco-bar .kht-eco-links{display:flex;align-items:center;gap:6px;margin:0 auto}' +
    '#kht-eco-bar .kht-eco-links a{display:inline-flex;align-items:center;justify-content:center;gap:5px;padding:6px 12px;border-radius:999px;color:#cfe8ee;text-decoration:none;font-size:13px;font-weight:600;white-space:nowrap;transition:background .15s,color .15s}' +
    '#kht-eco-bar .kht-eco-links a:hover{background:rgba(255,255,255,.12);color:#fff}' +
    '#kht-eco-bar .kht-eco-links a.active{background:' + activeBg + ';color:#fff;box-shadow:0 1px 4px rgba(0,0,0,.22)}' +
    '#kht-eco-bar .kht-eco-acts{display:flex;align-items:center;gap:6px;flex-shrink:0;position:relative}' +
    '#kht-eco-bar .kht-eco-btn{position:relative;display:inline-flex;align-items:center;justify-content:center;min-width:34px;height:34px;padding:0 10px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.1);color:#fff;border-radius:999px;font:600 14px/1 inherit;cursor:pointer}' +
    '#kht-eco-bar .kht-eco-btn:hover{background:rgba(255,255,255,.2)}' +
    '#kht-eco-bar .kht-eco-btn.dirty::after{content:"";position:absolute;top:4px;right:4px;width:8px;height:8px;border-radius:50%;background:#f08057;border:1.5px solid #0b3b49}' +

    /* Sync popover */
    '#kht-eco-pop{display:none;position:absolute;right:0;top:calc(100% + 8px);width:min(310px,calc(100vw - 24px));background:#fff;color:#0f2a33;border:1px solid #d5e6ea;border-radius:16px;padding:14px;box-shadow:0 12px 32px rgba(0,0,0,.22);z-index:200;text-align:left}' +
    ':root[data-theme=dark] #kht-eco-pop{background:#0f2a33;color:#eaf6f8;border-color:#1e4653}' +
    '#kht-eco-pop.open{display:block}' +
    '#kht-eco-pop h4{margin:0 0 6px;font-size:14px;font-weight:800}' +
    '#kht-eco-pop p{margin:0 0 10px;font-size:12.5px;color:#52707a;line-height:1.45}' +
    ':root[data-theme=dark] #kht-eco-pop p{color:#93b5bf}' +
    '#kht-eco-pop .kht-ep-btns{display:flex;flex-direction:column;gap:7px}' +
    '#kht-eco-pop button{width:100%;padding:9px 12px;border-radius:11px;border:1px solid #d5e6ea;background:#eaf4f6;color:inherit;font:700 13px/1.2 inherit;cursor:pointer}' +
    ':root[data-theme=dark] #kht-eco-pop button{background:#153641;border-color:#1e4653}' +
    '#kht-eco-pop button.kht-ep-main{background:#0d7c86;border-color:#0d7c86;color:#fff}' +
    '#kht-eco-pop .kht-ep-msg{margin-top:9px;font-size:12.5px;font-weight:600;color:#0d7c86}' +
    ':root[data-theme=dark] #kht-eco-pop .kht-ep-msg{color:#5eead4}' +
    '#kht-eco-pop .kht-ep-cfm{margin-top:10px;padding-top:10px;border-top:1px solid #d5e6ea}' +
    ':root[data-theme=dark] #kht-eco-pop .kht-ep-cfm{border-color:#1e4653}' +

    /* Mobile: Row 1 = Logo + Kiến Học Tập + ☁️ + ☀️/🌙; Row 2 = 4 tabs fitting 100% width */
    '@media(max-width:760px){' +
      '#kht-eco-bar .kht-eco-in{flex-wrap:wrap;padding:7px 10px 8px;gap:7px 8px}' +
      '#kht-eco-bar .kht-eco-brand{order:1;margin-right:auto;font-size:14.5px}' +
      '#kht-eco-bar .kht-eco-acts{order:2}' +
      '#kht-eco-bar .kht-eco-links{order:3;width:100%;margin:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px}' +
      '#kht-eco-bar .kht-eco-links a{padding:6px 4px;font-size:12px;gap:3px}' +
    '}';
  document.head.appendChild(style);

  var bar = document.createElement('nav');
  bar.id = 'kht-eco-bar';
  bar.setAttribute('aria-label', 'Hệ sinh thái Kiến Học Tập');
  bar.innerHTML =
    '<div class="kht-eco-in">' +
      '<a class="kht-eco-brand" href="/kien-hoc-tap/">' +
        '<img src="/kien-hoc-tap/logo-kien.png" alt="Kiến Học Tập" width="28" height="28">' +
        '<span>Kiến Học Tập</span>' +
      '</a>' +
      '<div class="kht-eco-links">' +
        items.map(function (it) {
          return '<a href="' + it.href + '"' + (it.id === cur ? ' class="active" aria-current="page"' : '') + '>' +
            '<span aria-hidden="true">' + it.icon + '</span>' +
            '<span>' + it.label + '</span></a>';
        }).join('') +
      '</div>' +
      '<div class="kht-eco-acts" id="kht-eco-acts">' +
        '<button type="button" class="kht-eco-btn" id="kht-eco-sync" title="Sao lưu & Đồng bộ 3 môn" aria-label="Sao lưu và Đồng bộ">☁️</button>' +
        '<button type="button" class="kht-eco-btn" id="kht-eco-theme"></button>' +
        '<div id="kht-eco-pop"></div>' +
      '</div>' +
    '</div>';

  function mount() {
    if (!document.body) return;
    if (!isUnlocked()) mountLock();
    if (!document.getElementById('kht-eco-bar')) {
      document.body.insertBefore(bar, document.body.firstChild);
      var tb = document.getElementById('kht-eco-theme');
      if (tb) {
        tb.onclick = function () { window.KHT_THEME.toggle(); };
        applyTheme(getTheme(), false);
      }
      var sb = document.getElementById('kht-eco-sync');
      var pop = document.getElementById('kht-eco-pop');
      var acts = document.getElementById('kht-eco-acts');
      if (sb && pop) {
        sb.onclick = function (e) {
          e.stopPropagation();
          pop.classList.toggle('open');
          if (pop.classList.contains('open')) renderSyncPop();
        };
        document.addEventListener('click', function (e) {
          if (acts && !acts.contains(e.target)) pop.classList.remove('open');
        });
      }
      paintSyncDot();
    }
  }
  if (document.body) mount();
  else document.addEventListener('DOMContentLoaded', mount);
})();
