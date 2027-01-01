// Kiến Học Tập — Bảng tổng hợp tiến độ từng ngày cho Tiếng Trung, Tiếng Anh và Tiếng Pháp.
(function () {
  var URL_SHEET = window.KHT_SHEET_URL || '';
  var SYNC_KEY = 'kht_hub_sync';
  var THEME_KEY = 'kht_hub_theme';
  var SKIP_KEYS = { kht_dong_bo: 1, phap_dong_bo: 1, kh_dong_bo: 1, kht_hub_sync: 1, kht_unlock_v1: 1 };
  var MAX_VAL = 2e6;

  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var readJ = function (k, fb) {
    try {
      var raw = localStorage.getItem(k);
      return raw ? JSON.parse(raw) : fb;
    } catch (e) {
      return fb;
    }
  };
  var writeJ = function (k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  };

  var WD_FULL = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  var WD_SHORT = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

  function pad2(n) { return n < 10 ? '0' + n : String(n); }
  function dateToYMD(d) {
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function msToYMD(ms) {
    if (!ms || isNaN(ms)) return null;
    var d = new Date(Number(ms));
    if (isNaN(d.getTime())) return null;
    return dateToYMD(d);
  }
  function frDayNoToYMD(dayNo) {
    var n = Number(dayNo);
    if (!isFinite(n)) return null;
    var d = new Date(n * 864e5);
    return d.getUTCFullYear() + '-' + pad2(d.getUTCMonth() + 1) + '-' + pad2(d.getUTCDate());
  }
  function ymdToDate(ymd) {
    var p = ymd.split('-').map(Number);
    return new Date(p[0], p[1] - 1, p[2], 12, 0, 0);
  }
  function addDays(ymd, delta) {
    var d = ymdToDate(ymd);
    d.setDate(d.getDate() + delta);
    return dateToYMD(d);
  }
  function fmtDM(ymd) {
    var p = ymd.split('-');
    return Number(p[2]) + '/' + Number(p[1]);
  }
  function fmtDMY(ymd) {
    var p = ymd.split('-');
    return pad2(Number(p[2])) + '/' + pad2(Number(p[1])) + '/' + p[0];
  }
  function fmtFull(ymd) {
    var d = ymdToDate(ymd);
    return WD_FULL[d.getDay()] + ', ' + fmtDMY(ymd);
  }
  function fmtTime(t) {
    var d = new Date(t);
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ' ' + pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + '/' + d.getFullYear();
  }
  function isYMD(s) { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s); }

  var TODAY = dateToYMD(new Date());

  function addEntry(map, ymd, label) {
    if (!isYMD(ymd)) return;
    if (!map[ymd]) map[ymd] = { count: 0, items: [] };
    map[ymd].count += 1;
    if (label && map[ymd].items.indexOf(label) < 0 && map[ymd].items.length < 12) {
      map[ymd].items.push(label);
    }
  }

  function calcStreak(dayMap) {
    var cur = dayMap[TODAY] ? TODAY : addDays(TODAY, -1);
    var n = 0;
    while (dayMap[cur]) {
      n++;
      cur = addDays(cur, -1);
    }
    return n;
  }

  function lastActive(dayMap) {
    var ks = Object.keys(dayMap).filter(isYMD).sort();
    return ks.length ? ks[ks.length - 1] : null;
  }

  // ---------- 1. Tiếng Trung (kien-hoc-hanyu: kht_*) ----------
  function parseHanyu() {
    var lt = readJ('kht_lt', null);
    var daNop = readJ('kht_da_nop', {});
    var snap = readJ('kht_hub_zh', null);
    var byDay = {};
    var totalTasksDone = 0;

    if (lt && lt.xong && typeof lt.xong === 'object') {
      Object.keys(lt.xong).forEach(function (tid) {
        var ts = lt.xong[tid];
        if (!ts) return;
        totalTasksDone++;
        var ymd = msToYMD(ts);
        var shortName = tid.indexOf(':np:') >= 0 ? 'Ngữ pháp bài học'
          : tid.indexOf(':kho') >= 0 ? 'Ôn Kho Chữ & Từ'
          : tid.indexOf(':sai') >= 0 ? 'Ôn câu sai'
          : 'Hoàn thành trạm học';
        addEntry(byDay, ymd, shortName);
      });
    }
    if (daNop && typeof daNop === 'object') {
      Object.keys(daNop).forEach(function (k) {
        var ts = daNop[k];
        if (!ts || typeof ts !== 'number') return;
        var ymd = msToYMD(ts);
        var seg = k.split('/').filter(Boolean).pop() || 'Bài học';
        addEntry(byDay, ymd, 'Nộp bài: ' + seg);
      });
    }

    var activeDays = Object.keys(byDay).length;
    var todayRec = byDay[TODAY] || null;
    var stage = lt && lt.capDau ? ('Lộ trình ' + String(lt.capDau).toUpperCase()) : 'Lộ trình HSK';
    var pct = 0;
    var progText = activeDays + ' ngày đã học · ' + totalTasksDone + ' đầu việc';

    if (snap && snap.totalDays > 0) {
      pct = typeof snap.pct === 'number' ? snap.pct : Math.min(100, Math.round((snap.doneDays / snap.totalDays) * 100));
      progText = snap.doneDays + ' / ' + snap.totalDays + ' ngày lộ trình';
    } else if (lt) {
      progText = activeDays + ' ngày có hoạt động (mở Tiếng Trung 1 lần để đồng bộ % lộ trình)';
    }

    var todayText = todayRec
      ? ('Đã hoàn thành ' + todayRec.count + ' mục hôm nay')
      : (lt ? 'Chưa đánh dấu mục nào hôm nay' : 'Chưa tạo lộ trình trên máy này');
    if (snap && snap.todayDate === TODAY && snap.todayTotal > 0) {
      todayText = 'Hôm nay: ' + snap.todayDone + ' / ' + snap.todayTotal + ' trạm';
    }

    return {
      id: 'zh',
      name: 'Tiếng Trung',
      sub: stage,
      flag: '🇨🇳',
      href: '/kien-hoc-hanyu/#/lo-trinh',
      homeHref: '/kien-hoc-hanyu/',
      byDay: byDay,
      doneToday: !!(todayRec || (snap && snap.todayDate === TODAY && snap.todayDone > 0)),
      todayCount: todayRec ? todayRec.count : 0,
      todayText: todayText,
      progText: progText,
      pct: pct,
      streak: (snap && typeof snap.streak === 'number') ? snap.streak : calcStreak(byDay),
      lastDate: lastActive(byDay),
      hasData: !!(lt || Object.keys(daNop || {}).length)
    };
  }

  // ---------- 2. Tiếng Anh (kien-hoc-english: kh-*) ----------
  function parseEnglish() {
    var cache = readJ('kh-cache', {});
    var pend = readJ('kh-pend', {});
    var snap = readJ('kh-hub', null);
    var docs = {};
    Object.keys(cache || {}).forEach(function (k) { docs[k] = Object.assign({}, cache[k]); });
    Object.keys(pend || {}).forEach(function (k) { docs[k] = Object.assign({}, docs[k] || {}, pend[k]); });

    var byDay = {};
    var doneVideos = 0;
    var doneGrammar = 0;
    var totalVideos = 57;

    Object.keys(docs).forEach(function (k) {
      var d = docs[k];
      if (!d || typeof d !== 'object') return;
      if (k.indexOf('l-') === 0) {
        var id = k.slice(2);
        var label = (id[0] === 'n' ? 'Ngọng ' : id[0] === 't' ? 'Thiểu ' : '') + id.slice(1);
        if (d.done) {
          doneVideos++;
          if (isYMD(d.on)) addEntry(byDay, d.on, 'Video ' + label + (d.hw ? ' + Bài tập' : ''));
        }
        if (isYMD(d.rv)) addEntry(byDay, d.rv, 'Ôn tập ' + label);
      }
    });

    var gr = docs.grammar || {};
    var totalGrammar = gr.proj ? 39 : 27;
    Object.keys(gr).forEach(function (k) {
      var v = gr[k];
      if (k[0] === 'd' && isYMD(k.slice(1)) && v) {
        addEntry(byDay, k.slice(1), 'Ngữ pháp Coursera (' + v + ')');
      } else if (/^m\d+_\d+$/.test(k) && v) {
        if (gr.proj || !/^m[48]_/.test(k)) doneGrammar++;
        if (isYMD(v)) addEntry(byDay, v, 'Xong mô-đun ngữ pháp ' + k);
      }
    });

    var log = docs.log || {};
    Object.keys(log).forEach(function (k) {
      if (k[0] !== 'd') return;
      var ymd = k.slice(1);
      var o = log[k];
      if (!isYMD(ymd) || !o) return;
      if (o.num) addEntry(byDay, ymd, 'Đếm số (' + o.num + ' lượt)');
      var spDone = (o.sp !== undefined) ? !!o.sp : ((o.talk || 0) >= 15);
      if (spDone) addEntry(byDay, ymd, 'Luyện nói' + (o.talk ? ' (' + o.talk + ' giây)' : ''));
    });

    var nums = docs.numbers || {};
    Object.keys(nums).forEach(function (k) {
      var o = nums[k];
      if (o && isYMD(o.on)) addEntry(byDay, o.on, 'Chặng đếm số ' + k.replace(/^s/, ''));
    });

    var totalSteps = (snap && snap.totalSteps > 0) ? snap.totalSteps : (totalVideos + totalGrammar);
    var doneSteps = (snap && snap.totalSteps > 0) ? snap.doneSteps : (doneVideos + doneGrammar);
    var dVid = (snap && snap.totalSteps > 0) ? snap.doneVideos : doneVideos;
    var dGr = (snap && snap.totalSteps > 0) ? snap.doneGrammar : doneGrammar;
    var pct = (snap && typeof snap.pct === 'number' && snap.totalSteps > 0)
      ? snap.pct
      : (totalSteps ? Math.min(100, Math.round((doneSteps / totalSteps) * 100)) : 0);
    var todayRec = byDay[TODAY] || null;
    var hasData = Object.keys(docs).length > 0;
    var todayText = todayRec
      ? ('Đã hoàn thành ' + todayRec.count + ' mục hôm nay')
      : (hasData ? 'Chưa đánh dấu mục nào hôm nay' : 'Chưa có dữ liệu học trên máy này');
    if (snap && snap.todayDate === TODAY && snap.todayTotal > 0) {
      todayText = 'Hôm nay: ' + snap.todayDone + ' / ' + snap.todayTotal + ' trạm';
    }

    return {
      id: 'en',
      name: 'Tiếng Anh',
      sub: 'Ngọng & Thiểu · Ngữ pháp',
      flag: '🇬🇧',
      href: '/kien-hoc-english/#hom-nay',
      homeHref: '/kien-hoc-english/',
      byDay: byDay,
      doneToday: !!(todayRec || (snap && snap.todayDate === TODAY && snap.todayDone > 0)),
      todayCount: todayRec ? todayRec.count : 0,
      todayText: todayText,
      progText: doneSteps + ' / ' + totalSteps + ' bước (' + dVid + ' video · ' + dGr + ' ngữ pháp)',
      pct: pct,
      streak: calcStreak(byDay),
      lastDate: lastActive(byDay),
      hasData: hasData
    };
  }

  // ---------- 3. Tiếng Pháp (kien-hoc-french: phap-*) ----------
  function parseFrench() {
    var p = readJ('phap-tien-do', null);
    var snap = readJ('phap-hub', null);
    var editoDone = readJ('phap-edito-a1', null);
    var srs = readJ('phap-srs', null);
    var curLvl = '';
    try { curLvl = localStorage.getItem('phap-edito-lvl') || 'A1'; } catch (e) { curLvl = 'A1'; }
    var byDay = {};
    var doneSteps = 0;
    var doneRoadmapDays = 0;

    if (p && p.st && typeof p.st === 'object') {
      Object.keys(p.st).forEach(function (k) {
        var ts = p.st[k];
        if (!ts) return;
        if (/^(a\d+|b\d+)-n\d+$/.test(k)) {
          doneRoadmapDays++;
          return;
        }
        doneSteps++;
        var ymd = msToYMD(ts);
        var parts = k.split('-');
        var stepMap = { nghe: 'Nghe', doc: 'Đọc', tu: 'Từ vựng', ngu: 'Ngữ pháp', do: 'Câu đố', noi: 'Nói', am: 'Phát âm' };
        var label = (parts[0] || '').toUpperCase() + (stepMap[parts[1]] ? ' · ' + stepMap[parts[1]] : '');
        addEntry(byDay, ymd, label);
      });
    }
    if (p && p.days && typeof p.days === 'object') {
      Object.keys(p.days).forEach(function (dayNo) {
        if (!p.days[dayNo]) return;
        var ymd = frDayNoToYMD(dayNo);
        if (ymd && !byDay[ymd]) {
          addEntry(byDay, ymd, 'Đã học tiếng Pháp');
        }
      });
    }
    if (editoDone && typeof editoDone === 'object') {
      Object.keys(editoDone).forEach(function (k) {
        var v = editoDone[k];
        if (typeof v === 'number' && v > 1e11) {
          addEntry(byDay, msToYMD(v), 'ÉDITO · ' + k);
        }
      });
    }
    if (srs && typeof srs === 'object') {
      Object.keys(srs).forEach(function (k) {
        var o = srs[k];
        var ts = o && (o.last || o.ts || o.at);
        if (typeof ts === 'number' && ts > 1e11) {
          addEntry(byDay, msToYMD(ts), 'Ôn từ SRS Tiếng Pháp');
        }
      });
    }

    var totalDays = (snap && snap.totalDays > 0) ? snap.totalDays : 132;
    var doneDays = (snap && snap.totalDays > 0) ? snap.doneDays : doneRoadmapDays;
    var pct = (snap && typeof snap.pct === 'number' && snap.totalDays > 0)
      ? snap.pct
      : Math.min(100, Math.round((doneDays / totalDays) * 100));
    var todayRec = byDay[TODAY] || null;
    var editoCount = editoDone && typeof editoDone === 'object' ? Object.keys(editoDone).filter(function (k) { return !!editoDone[k]; }).length : 0;
    var hasData = !!(
      (p && (Object.keys(p.st || {}).length || Object.keys(p.days || {}).length)) ||
      editoCount > 0 ||
      (srs && Object.keys(srs).length > 0)
    );

    return {
      id: 'fr',
      name: 'Tiếng Pháp',
      sub: 'ÉDITO ' + curLvl + ' (A1–B2)',
      flag: '🇫🇷',
      href: '/kien-hoc-french/#giao-trinh',
      homeHref: '/kien-hoc-french/',
      byDay: byDay,
      doneToday: !!todayRec,
      todayCount: todayRec ? todayRec.count : 0,
      todayText: todayRec
        ? ('Đã hoàn thành ' + todayRec.count + ' hoạt động hôm nay')
        : (hasData ? 'Chưa đánh dấu mục nào hôm nay' : 'Chưa có dữ liệu học trên máy này'),
      progText: doneDays + ' / ' + totalDays + ' ngày lộ trình' + (editoCount ? ' · ' + editoCount + ' bài ÉDITO' : ' · ' + doneSteps + ' mục đã làm'),
      pct: pct,
      streak: (snap && typeof snap.streak === 'number') ? snap.streak : calcStreak(byDay),
      lastDate: lastActive(byDay),
      hasData: hasData
    };
  }

  // ---------- State & Rendering ----------
  var state = {
    viewYear: new Date().getFullYear(),
    viewMonth: new Date().getMonth(), // 0..11
    selectedDay: TODAY,
    data: null
  };

  function collectAll() {
    var zh = parseHanyu();
    var en = parseEnglish();
    var fr = parseFrench();
    var subs = [zh, en, fr];
    var allDays = {};
    subs.forEach(function (s) {
      Object.keys(s.byDay).forEach(function (ymd) {
        if (!allDays[ymd]) allDays[ymd] = { zh: null, en: null, fr: null, n: 0 };
        allDays[ymd][s.id] = s.byDay[ymd];
        allDays[ymd].n += 1;
      });
    });

    // Combined streak (any language studied on consecutive days)
    var cur = allDays[TODAY] ? TODAY : addDays(TODAY, -1);
    var combinedStreak = 0;
    while (allDays[cur]) {
      combinedStreak++;
      cur = addDays(cur, -1);
    }

    // Count days with all 3 languages + active days in last 30 days
    var all3Count = 0;
    var last30Active = 0;
    var cutoff30 = addDays(TODAY, -29);
    Object.keys(allDays).forEach(function (ymd) {
      if (allDays[ymd].n === 3) all3Count++;
      if (ymd >= cutoff30 && ymd <= TODAY) last30Active++;
    });

    return {
      zh: zh, en: en, fr: fr, subs: subs,
      allDays: allDays,
      todayDoneCount: subs.filter(function (s) { return s.doneToday; }).length,
      combinedStreak: combinedStreak,
      all3Count: all3Count,
      last30Active: last30Active
    };
  }

  function renderHero(D) {
    var msg = D.todayDoneCount === 3
      ? 'Tuyệt vời! Bạn đã chạm mốc cả 3 ngôn ngữ hôm nay.'
      : D.todayDoneCount > 0
        ? 'Bạn đã học ' + D.todayDoneCount + '/3 môn hôm nay. Cố thêm ' + (3 - D.todayDoneCount) + ' môn nữa nhé!'
        : 'Chưa ghi nhận bài học nào hôm nay. Chọn một môn bên dưới để bắt đầu!';

    $('hero').innerHTML =
      '<div class="hero">' +
        '<div>' +
          '<span class="date-pill">📅 ' + esc(fmtFull(TODAY)) + '</span>' +
          '<h2>Tiến độ hôm nay: ' + D.todayDoneCount + ' / 3 môn</h2>' +
          '<p>' + esc(msg) + '</p>' +
        '</div>' +
        '<div class="hero-stats">' +
          '<div class="hstat"><b>🔥 ' + D.combinedStreak + '</b><span>Chuỗi ngày học</span></div>' +
          '<div class="hstat"><b>🌟 ' + D.all3Count + '</b><span>Ngày đủ 3 môn</span></div>' +
          '<div class="hstat"><b>' + D.last30Active + '/30</b><span>Ngày học tháng qua</span></div>' +
        '</div>' +
      '</div>';
  }

  function renderCards(D) {
    $('subjectCards').innerHTML = D.subs.map(function (s) {
      return (
        '<article class="card ' + s.id + '">' +
          '<div class="card-head">' +
            '<div class="card-title">' +
              '<div class="flag" aria-hidden="true">' + s.flag + '</div>' +
              '<div><h3>' + esc(s.name) + '</h3><small>' + esc(s.sub) + '</small></div>' +
            '</div>' +
            '<span class="badge ' + (s.doneToday ? 'ok' : 'wait') + '">' +
              (s.doneToday ? '✓ Đã học' : 'Chưa học') +
            '</span>' +
          '</div>' +
          '<div class="card-today">' +
            '<b>' + esc(s.todayText) + '</b>' +
            '<span class="meta">🔥 Chuỗi: ' + s.streak + ' ngày · Gần nhất: ' + (s.lastDate ? esc(fmtDMY(s.lastDate)) : 'Chưa có') + '</span>' +
          '</div>' +
          '<div>' +
            '<div class="prog-row"><span>Tổng tiến độ</span><b>' + s.pct + '%</b></div>' +
            '<div class="bar"><i style="width:' + s.pct + '%"></i></div>' +
            '<div style="font-size:12px;color:var(--muted);margin-top:5px">' + esc(s.progText) + '</div>' +
          '</div>' +
          '<div class="card-foot">' +
            '<a class="btn primary" href="' + s.href + '">Vào học ngay →</a>' +
            '<a class="btn" href="' + s.homeHref + '" title="Mở trang chính">Trang chủ</a>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  function renderCalendar(D) {
    var y = state.viewYear, m = state.viewMonth;
    var first = new Date(y, m, 1);
    var daysInMonth = new Date(y, m + 1, 0).getDate();
    var startOffset = (first.getDay() + 6) % 7; // Monday = 0

    var cells = '';
    for (var i = 0; i < startOffset; i++) {
      cells += '<div class="cal-cell empty"></div>';
    }
    for (var day = 1; day <= daysInMonth; day++) {
      var ymd = y + '-' + pad2(m + 1) + '-' + pad2(day);
      var rec = D.allDays[ymd];
      var cls = 'cal-cell' +
        (ymd === TODAY ? ' today' : '') +
        (ymd === state.selectedDay ? ' selected' : '') +
        (rec && rec.n === 3 ? ' all3' : '');
      cells +=
        '<button type="button" class="' + cls + '" data-day="' + ymd + '" aria-label="Ngày ' + fmtDMY(ymd) + '">' +
          '<span class="num">' + day + '</span>' +
          '<span class="cal-dots">' +
            '<i class="dot zh' + (rec && rec.zh ? '' : ' off') + '"></i>' +
            '<i class="dot en' + (rec && rec.en ? '' : ' off') + '"></i>' +
            '<i class="dot fr' + (rec && rec.fr ? '' : ' off') + '"></i>' +
          '</span>' +
        '</button>';
    }

    $('calendarPanel').innerHTML =
      '<div class="cal-head">' +
        '<div class="cal-nav">' +
          '<button type="button" id="calPrev" aria-label="Tháng trước">‹</button>' +
          '<b>Tháng ' + (m + 1) + ' / ' + y + '</b>' +
          '<button type="button" id="calNext" aria-label="Tháng sau">›</button>' +
        '</div>' +
        '<button type="button" class="btn" id="calToday" style="padding:5px 11px;font-size:12.5px">Hôm nay</button>' +
      '</div>' +
      '<div class="cal-wds">' + WD_SHORT.map(function (w) { return '<div>' + w + '</div>'; }).join('') + '</div>' +
      '<div class="cal-days">' + cells + '</div>';

    $('calPrev').onclick = function () {
      state.viewMonth--;
      if (state.viewMonth < 0) { state.viewMonth = 11; state.viewYear--; }
      renderCalendar(state.data);
    };
    $('calNext').onclick = function () {
      state.viewMonth++;
      if (state.viewMonth > 11) { state.viewMonth = 0; state.viewYear++; }
      renderCalendar(state.data);
    };
    $('calToday').onclick = function () {
      var now = new Date();
      state.viewYear = now.getFullYear();
      state.viewMonth = now.getMonth();
      state.selectedDay = TODAY;
      renderCalendar(state.data);
      renderDayDetail(state.data);
    };
    $('calendarPanel').querySelectorAll('[data-day]').forEach(function (btn) {
      btn.onclick = function () {
        state.selectedDay = btn.getAttribute('data-day');
        renderCalendar(state.data);
        renderDayDetail(state.data);
      };
    });
  }

  function renderDayDetail(D) {
    var ymd = state.selectedDay;
    var rec = D.allDays[ymd] || { zh: null, en: null, fr: null, n: 0 };
    var listHtml = D.subs.map(function (s) {
      var r = rec[s.id];
      return (
        '<div class="detail-item ' + s.id + '">' +
          '<div class="di-top">' +
            '<span>' + s.flag + ' ' + esc(s.name) + '</span>' +
            '<span class="badge ' + (r ? 'ok' : 'wait') + '">' + (r ? ('✓ ' + r.count + ' mục') : 'Chưa học') + '</span>' +
          '</div>' +
          '<div class="di-body">' +
            (r && r.items.length
              ? r.items.map(esc).join(' · ')
              : 'Không có hoạt động được ghi nhận trong ngày này.') +
          '</div>' +
        '</div>'
      );
    }).join('');

    $('dayDetailPanel').innerHTML =
      '<div class="detail-head">' +
        '<h3>📌 ' + esc(fmtFull(ymd)) + '</h3>' +
        '<span class="pill ' + (rec.n === 3 ? 'ok' : rec.n > 0 ? 'zh' : 'none') + '">' + rec.n + ' / 3 môn</span>' +
      '</div>' +
      '<div class="detail-list">' + listHtml + '</div>';
  }

  function renderRecent14(D) {
    var rows = '';
    for (var i = 0; i < 14; i++) {
      var ymd = addDays(TODAY, -i);
      var rec = D.allDays[ymd] || { zh: null, en: null, fr: null, n: 0 };
      var wd = WD_FULL[ymdToDate(ymd).getDay()];
      rows +=
        '<tr data-row-day="' + ymd + '">' +
          '<td><b>' + (i === 0 ? 'Hôm nay' : wd) + '</b> <span style="color:var(--muted)">' + fmtDM(ymd) + '</span></td>' +
          '<td>' + (rec.zh ? '<span class="pill zh">✓ ' + rec.zh.count + ' mục</span>' : '<span class="pill none">—</span>') + '</td>' +
          '<td>' + (rec.en ? '<span class="pill en">✓ ' + rec.en.count + ' mục</span>' : '<span class="pill none">—</span>') + '</td>' +
          '<td>' + (rec.fr ? '<span class="pill fr">✓ ' + rec.fr.count + ' mục</span>' : '<span class="pill none">—</span>') + '</td>' +
          '<td>' + (rec.n === 3 ? '<span class="pill ok">🌟 3/3</span>' : rec.n > 0 ? '<span class="pill zh">' + rec.n + '/3</span>' : '<span class="pill none">0/3</span>') + '</td>' +
        '</tr>';
    }
    $('recentPanel').innerHTML =
      '<table class="daily-table">' +
        '<thead><tr><th>Ngày</th><th>🇨🇳 Tiếng Trung</th><th>🇬🇧 Tiếng Anh</th><th>🇫🇷 Tiếng Pháp</th><th>Tổng</th></tr></thead>' +
        '<tbody>' + rows + '</tbody>' +
      '</table>';

    $('recentPanel').querySelectorAll('[data-row-day]').forEach(function (tr) {
      tr.onclick = function () {
        var ymd = tr.getAttribute('data-row-day');
        var d = ymdToDate(ymd);
        state.selectedDay = ymd;
        state.viewYear = d.getFullYear();
        state.viewMonth = d.getMonth();
        renderCalendar(state.data);
        renderDayDetail(state.data);
        $('dayDetailPanel').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      };
    });
  }

  function renderAll() {
    var nowYMD = dateToYMD(new Date());
    if (nowYMD !== TODAY) {
      if (state.selectedDay === TODAY) state.selectedDay = nowYMD;
      TODAY = nowYMD;
    }
    state.data = collectAll();
    renderHero(state.data);
    renderCards(state.data);
    renderCalendar(state.data);
    renderDayDetail(state.data);
    renderRecent14(state.data);
  }

  // ---------- Theme (dùng chung kht_theme với toàn bộ hệ sinh thái) ----------
  function initTheme() {
    var btn = $('themeBtn');
    var paint = function () {
      var dark = document.documentElement.getAttribute('data-theme') === 'dark';
      btn.textContent = dark ? '🌙' : '☀️';
    };
    if (window.KHT_THEME) {
      document.documentElement.dataset.theme = window.KHT_THEME.get();
    } else {
      var saved = localStorage.getItem('kht_theme') || localStorage.getItem(THEME_KEY) || 'light';
      document.documentElement.dataset.theme = saved === 'dark' ? 'dark' : 'light';
    }
    paint();
    btn.onclick = function () {
      if (window.KHT_THEME) {
        window.KHT_THEME.toggle();
      } else {
        var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        document.documentElement.dataset.theme = next;
        try { localStorage.setItem('kht_theme', next); localStorage.setItem(THEME_KEY, next); } catch (e) {}
      }
      paint();
    };
    window.addEventListener('kht-theme-change', paint);
  }

  // ---------- Unified Cloud Sync (Trung · Anh · Pháp) ----------
  function isAppKey(k) {
    if (!k || SKIP_KEYS[k]) return false;
    return k.indexOf('kht_') === 0 || k.indexOf('phap-') === 0 || k.indexOf('kh-') === 0;
  }
  function collectLocalSync() {
    var du = {}, ks = [];
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (isAppKey(k)) ks.push(k);
    }
    ks.sort();
    ks.forEach(function (k) {
      var v = localStorage.getItem(k);
      if (v && v.length < MAX_VAL) du[k] = v;
    });
    return du;
  }
  function deviceName() {
    var u = navigator.userAgent;
    return (/Android/.test(u) ? 'Android' : /iPhone|iPad/.test(u) ? 'iPhone/iPad' : /Windows/.test(u) ? 'Windows' : /Mac/.test(u) ? 'Mac' : 'Máy khác') +
      ' · ' + (/Edg\//.test(u) ? 'Edge' : /Chrome\//.test(u) ? 'Chrome' : /Firefox\//.test(u) ? 'Firefox' : /Safari\//.test(u) ? 'Safari' : 'Trình duyệt');
  }
  function fetchRemote(cb) {
    if (!URL_SHEET) return cb(null, 'Chưa cấu hình Google Apps Script.');
    fetch(URL_SHEET + (URL_SHEET.indexOf('?') < 0 ? '?' : '&') + 'lay=tien-do', { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (o) { cb(o); }, function () { cb(null, 'Không tải được dữ liệu từ Google Drive.'); });
  }
  function pushAll(cb) {
    if (!URL_SHEET) return cb(false, 'Chưa cấu hình Google Apps Script.');
    var localDu = collectLocalSync();
    if (!Object.keys(localDu).length) return cb(false, 'Chưa có dữ liệu học nào trên máy này để lưu.');
    fetchRemote(function (remote, err) {
      if (!remote && err) return cb(false, 'Không kết nối được Drive để gộp dữ liệu — chưa ghi đè.');
      var merged = remote && remote.co && remote.du ? Object.assign({}, remote.du) : {};
      Object.keys(localDu).forEach(function (k) { merged[k] = localDu[k]; });
      fetch(URL_SHEET, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          loai: 'tien-do',
          luc: new Date().toISOString(),
          may: deviceName(),
          ghiChu: 'Kiến Học Tập (3 môn)',
          du: merged
        })
      }).then(function () {
        writeJ(SYNC_KEY, { luc: Date.now() });
        cb(true);
      }, function () {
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
    writeJ(SYNC_KEY, { luc: Date.now() });
    renderAll();
  }
  function exportBackup() {
    var payload = {
      app: 'Kiến Học Tập',
      exportedAt: new Date().toISOString(),
      data: collectLocalSync()
    };
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'kien-hoc-tap-backup-' + TODAY + '.json';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }

  function renderSyncPop(msg) {
    var st = readJ(SYNC_KEY, {});
    $('syncPop').innerHTML =
      '<h4>☁️ Đồng bộ cả 3 môn</h4>' +
      '<p>' + (st.luc ? ('Đồng bộ gần nhất: <b>' + fmtTime(st.luc) + '</b>') : 'Dùng chung kho Google Drive với Tiếng Trung, Tiếng Anh và Tiếng Pháp.') + '</p>' +
      '<div class="s-btns">' +
        '<button type="button" class="btn primary" id="hubPush">☁️ Lưu tiến độ 3 môn lên Drive</button>' +
        '<button type="button" class="btn" id="hubPull">⬇️ Tải tiến độ 3 môn về máy này</button>' +
        '<button type="button" class="btn" id="hubExport">💾 Tải file sao lưu .json</button>' +
      '</div>' +
      (msg ? '<div class="s-msg">' + esc(msg) + '</div>' : '');

    $('hubPush').onclick = function () {
      this.disabled = true;
      this.textContent = 'Đang lưu…';
      pushAll(function (ok, err) {
        renderSyncPop(ok ? '✅ Đã lưu tiến độ cả 3 môn lên Google Drive.' : '⚠️ ' + err);
      });
    };
    $('hubPull').onclick = function () {
      var btn = this;
      btn.disabled = true;
      btn.textContent = 'Đang kiểm tra…';
      fetchRemote(function (o, err) {
        if (!o) return renderSyncPop('⚠️ ' + err);
        if (!o.co || !o.du) return renderSyncPop('Chưa có bản lưu nào trên Google Drive.');
        var ks = Object.keys(o.du);
        var hasZh = ks.some(function (k) { return k.indexOf('kht_') === 0; });
        var hasEn = ks.some(function (k) { return k.indexOf('kh-') === 0; });
        var hasFr = ks.some(function (k) { return k.indexOf('phap-') === 0; });
        var tags = [hasZh && 'Trung', hasEn && 'Anh', hasFr && 'Pháp'].filter(Boolean).join(' · ') || 'Dữ liệu học';
        $('syncPop').insertAdjacentHTML('beforeend',
          '<div style="margin-top:10px;padding-top:10px;border-top:1px solid var(--border);font-size:12.5px">' +
            '<p style="margin-bottom:8px">Bản lưu lúc <b>' + esc(fmtTime(o.luc)) + '</b> (' + esc(o.may || 'máy khác') + ')<br>Bao gồm: <b>' + esc(tags) + '</b>.</p>' +
            '<button type="button" class="btn primary" style="width:100%" id="hubConfirmPull">Đồng ý tải về</button>' +
          '</div>');
        btn.remove();
        $('hubConfirmPull').onclick = function () {
          applyRemote(o);
          renderSyncPop('✅ Đã tải và cập nhật tiến độ cả 3 môn.');
        };
      });
    };
    $('hubExport').onclick = exportBackup;
  }

  function initSync() {
    var pop = $('syncPop'), wrap = $('syncWrap');
    $('syncBtn').onclick = function (e) {
      e.stopPropagation();
      pop.classList.toggle('open');
      if (pop.classList.contains('open')) renderSyncPop();
    };
    document.addEventListener('click', function (e) {
      if (!wrap.contains(e.target)) pop.classList.remove('open');
    });

    // If this device has no local progress for any of the 3 languages, check cloud once
    var D = state.data;
    if (URL_SHEET && !D.zh.hasData && !D.en.hasData && !D.fr.hasData && !sessionStorage.getItem('kht_hub_ask')) {
      sessionStorage.setItem('kht_hub_ask', '1');
      fetchRemote(function (o) {
        if (!o || !o.co || !o.du || !Object.keys(o.du).some(isAppKey)) return;
        $('cloudBanner').innerHTML =
          '<div class="banner">' +
            '<span>☁️ Tìm thấy bản sao lưu tiến độ lúc <b>' + esc(fmtTime(o.luc)) + '</b> (' + esc(o.may || 'máy khác') + '). Tải về máy này?</span>' +
            '<div style="display:flex;gap:8px">' +
              '<button type="button" class="btn primary" id="bnPull">Tải về ngay</button>' +
              '<button type="button" class="btn" id="bnSkip">Để sau</button>' +
            '</div>' +
          '</div>';
        $('bnPull').onclick = function () { applyRemote(o); $('cloudBanner').innerHTML = ''; };
        $('bnSkip').onclick = function () { $('cloudBanner').innerHTML = ''; };
      });
    }
  }

  // Re-render when returning to tab (in case user studied in another tab!)
  window.addEventListener('storage', renderAll);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') renderAll();
  });

  initTheme();
  renderAll();
  initSync();
})();
