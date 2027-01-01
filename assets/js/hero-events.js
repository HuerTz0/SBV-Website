/*
 * Next 3 upcoming events from the temple Google Calendar, for the home page.
 * Reads the public iCal feed through a CORS proxy and shows the events in the
 * hero card. If the feed does not load, or there are no events, the card
 * shows a short message and the link to the Events page stays.
 */
(function () {
  'use strict';

  var CALENDAR_URL = 'https://calendar.google.com/calendar/ical/sadhananda.vihara%40gmail.com/public/basic.ics';
  var REGINA = 'America/Regina';
  var EVENT_LIMIT = 3;
  var DAY_MS = 86400000;
  var WEEKDAYS = { SU: 0, MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6 };

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function getPartsInZone(ms, tz) {
    var fmt = new Intl.DateTimeFormat('en-US', {
      timeZone: tz, hour12: false,
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    });
    var out = {};
    fmt.formatToParts(new Date(ms)).forEach(function (part) {
      if (part.type !== 'literal') out[part.type] = part.value;
    });
    var hour = parseInt(out.hour, 10);
    if (hour === 24) hour = 0;
    return {
      y: parseInt(out.year, 10), m: parseInt(out.month, 10), d: parseInt(out.day, 10),
      H: hour, M: parseInt(out.minute, 10), S: parseInt(out.second, 10)
    };
  }

  function tzOffsetMs(ms, tz) {
    var p = getPartsInZone(ms, tz);
    var whole = Math.floor(ms / 1000) * 1000;
    return Date.UTC(p.y, p.m - 1, p.d, p.H, p.M, p.S) - whole;
  }

  function zonedToUtc(y, m, d, H, M, S, tz) {
    var guess = Date.UTC(y, m - 1, d, H, M, S);
    var off = tzOffsetMs(guess, tz);
    var t = guess - off;
    var off2 = tzOffsetMs(t, tz);
    if (off2 !== off) t = guess - off2;
    return t;
  }

  function parsePropDate(prop) {
    if (!prop) return null;
    var v = String(prop.value || '').trim();
    var params = prop.params || {};
    var y, mo, d, H, M, S, tz, ms;
    if (params.VALUE === 'DATE' || /^\d{8}$/.test(v)) {
      if (!/^\d{8}$/.test(v)) return null;
      y = parseInt(v.slice(0, 4), 10);
      mo = parseInt(v.slice(4, 6), 10);
      d = parseInt(v.slice(6, 8), 10);
      return { allDay: true, y: y, m: mo, d: d, H: 0, M: 0, S: 0, tz: REGINA, ms: zonedToUtc(y, mo, d, 0, 0, 0, REGINA) };
    }
    var mm = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z)?$/.exec(v);
    if (!mm) return null;
    y = parseInt(mm[1], 10); mo = parseInt(mm[2], 10); d = parseInt(mm[3], 10);
    H = parseInt(mm[4], 10); M = parseInt(mm[5], 10); S = parseInt(mm[6], 10);
    tz = mm[7] ? 'UTC' : (params.TZID || REGINA);
    ms = mm[7] ? Date.UTC(y, mo - 1, d, H, M, S) : zonedToUtc(y, mo, d, H, M, S, tz);
    return { allDay: false, y: y, m: mo, d: d, H: H, M: M, S: S, tz: tz, ms: ms };
  }

  function parseDuration(value) {
    var m = /^([+-])?P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(String(value || '').trim());
    if (!m) return 0;
    var ms = ((parseInt(m[2] || '0', 10) * 24 + parseInt(m[3] || '0', 10)) * 60 + parseInt(m[4] || '0', 10)) * 60 * 1000 +
      parseInt(m[5] || '0', 10) * 1000;
    return m[1] === '-' ? -ms : ms;
  }

  function unescapeText(value) {
    return String(value || '')
      .replace(/\\n/gi, ' ')
      .replace(/\\,/g, ',')
      .replace(/\\;/g, ';')
      .replace(/\\\\/g, '\\');
  }

  function parseLine(line) {
    var idx = line.indexOf(':');
    if (idx < 0) return null;
    var left = line.slice(0, idx);
    var parts = left.split(';');
    var params = {};
    for (var i = 1; i < parts.length; i++) {
      var p = parts[i].split('=');
      if (p.length > 1) params[p[0].toUpperCase()] = p.slice(1).join('=');
    }
    return { name: parts[0].toUpperCase(), params: params, value: line.slice(idx + 1) };
  }

  function dateKeyFromFields(y, mo, d, H, M, S, allDay, utcMs) {
    if (allDay) return 'D:' + y + pad(mo) + pad(d);
    if (utcMs != null) return 'Z:' + utcMs;
    return 'L:' + y + pad(mo) + pad(d) + 'T' + pad(H) + pad(M) + pad(S);
  }

  function propDateKey(prop) {
    var p = parsePropDate(prop);
    if (!p) return '';
    if (p.allDay) return dateKeyFromFields(p.y, p.m, p.d, 0, 0, 0, true);
    if (p.tz === 'UTC') return dateKeyFromFields(p.y, p.m, p.d, p.H, p.M, p.S, false, p.ms);
    return dateKeyFromFields(p.y, p.m, p.d, p.H, p.M, p.S, false);
  }

  function dayMatchesRule(cursorMs, startMs, ds, rule) {
    var cy = new Date(cursorMs).getUTCFullYear();
    var cm = new Date(cursorMs).getUTCMonth() + 1;
    var cd = new Date(cursorMs).getUTCDate();
    var wd = new Date(cursorMs).getUTCDay();
    var diffDays = Math.round((cursorMs - startMs) / DAY_MS);
    var startWd = new Date(startMs).getUTCDay();
    var freq = rule.FREQ || '';
    var interval = Math.max(1, parseInt(rule.INTERVAL || '1', 10));
    var byDay = rule.BYDAY || [];
    var byMonthDay = rule.BYMONTHDAY || [];
    var byMonth = rule.BYMONTH || [];

    if (byMonth.length && byMonth.indexOf(cm) === -1) return false;

    var dayOfMonthMatches = function (targetDay) {
      for (var i = 0; i < byMonthDay.length; i++) {
        var n = byMonthDay[i];
        if (n > 0 && cd === n) return true;
        if (n < 0 && cd === new Date(Date.UTC(cy, cm, 0)).getUTCDate() + 1 + n) return true;
      }
      return false;
    };
    var byDayMatches = function (withOrdinal) {
      for (var i = 0; i < byDay.length; i++) {
        var tok = byDay[i];
        if (WEEKDAYS[tok.day] !== wd) continue;
        if (!withOrdinal || tok.ord == null) return true;
        var daysInMonth = new Date(Date.UTC(cy, cm, 0)).getUTCDate();
        var pos = Math.floor((cd - 1) / 7) + 1;
        var neg = -(Math.floor((daysInMonth - cd) / 7) + 1);
        if (tok.ord === pos || tok.ord === neg) return true;
      }
      return false;
    };

    if (freq === 'DAILY') {
      if (diffDays % interval !== 0) return false;
      if (byDay.length && !byDayMatches(false)) return false;
      if (byMonthDay.length && !dayOfMonthMatches()) return false;
      return true;
    }
    if (freq === 'WEEKLY') {
      var weekStart = function (ms) {
        var dow = (new Date(ms).getUTCDay() + 6) % 7;
        return ms - dow * DAY_MS;
      };
      var weekDiff = Math.round((weekStart(cursorMs) - weekStart(startMs)) / (7 * DAY_MS));
      if (weekDiff % interval !== 0) return false;
      if (byDay.length) return byDayMatches(false);
      return wd === startWd;
    }
    if (freq === 'MONTHLY') {
      var monthDiff = (cy - ds.y) * 12 + (cm - ds.m);
      if (monthDiff % interval !== 0) return false;
      if (byMonthDay.length && !dayOfMonthMatches()) return false;
      if (byDay.length) return byDayMatches(true);
      if (!byMonthDay.length) return cd === ds.d;
      return true;
    }
    if (freq === 'YEARLY') {
      var yearDiff = cy - ds.y;
      if (yearDiff % interval !== 0) return false;
      if (byMonth.length) {
        if (byMonth.indexOf(cm) === -1) return false;
      } else if (cm !== ds.m) {
        return false;
      }
      if (byMonthDay.length) return dayOfMonthMatches();
      if (byDay.length) return byDayMatches(true);
      return cd === ds.d;
    }
    return false;
  }

  function parseRule(value) {
    var rule = { BYDAY: [], BYMONTHDAY: [], BYMONTH: [] };
    String(value || '').split(';').forEach(function (part) {
      var idx = part.indexOf('=');
      if (idx < 0) return;
      var key = part.slice(0, idx).toUpperCase();
      var val = part.slice(idx + 1).toUpperCase();
      if (key === 'BYDAY') {
        val.split(',').forEach(function (tok) {
          var m = /^([+-]?\d+)?([A-Z]{2})$/.exec(tok);
          if (m && WEEKDAYS[m[2]] != null) rule.BYDAY.push({ ord: m[1] ? parseInt(m[1], 10) : null, day: m[2] });
        });
      } else if (key === 'BYMONTHDAY') {
        val.split(',').forEach(function (n) {
          var num = parseInt(n, 10);
          if (!isNaN(num)) rule.BYMONTHDAY.push(num);
        });
      } else if (key === 'BYMONTH') {
        val.split(',').forEach(function (n) {
          var num = parseInt(n, 10);
          if (!isNaN(num)) rule.BYMONTH.push(num);
        });
      } else {
        rule[key] = val;
      }
    });
    return rule;
  }

  function parseIcsEvents(text, fallbackTitle) {
    var lines = String(text || '').replace(/\r?\n[ \t]/g, '').split(/\r?\n/);
    var events = [];
    var inEvent = false;
    var inAlarm = false;
    var props = [];

    var finish = function () {
      var get = function (name) {
        for (var i = 0; i < props.length; i++) if (props[i].name === name) return props[i];
        return null;
      };
      var getAll = function (name) {
        var out = [];
        for (var i = 0; i < props.length; i++) if (props[i].name === name) out.push(props[i]);
        return out;
      };
      var dtstart = get('DTSTART');
      var ds = parsePropDate(dtstart);
      if (!ds) return;
      var de = parsePropDate(get('DTEND'));
      var durationMs;
      if (de) durationMs = de.ms - ds.ms;
      else if (get('DURATION')) durationMs = parseDuration(get('DURATION').value);
      else durationMs = ds.allDay ? DAY_MS : 0;
      if (!(durationMs > 0)) durationMs = ds.allDay ? DAY_MS : 0;

      var summaryProp = get('SUMMARY');
      var title = unescapeText(summaryProp ? summaryProp.value : '').trim() || fallbackTitle || 'Temple event';
      var exdates = {};
      getAll('EXDATE').forEach(function (prop) {
        String(prop.value || '').split(',').forEach(function (v) {
          var key = propDateKey({ value: v, params: prop.params });
          if (key) exdates[key] = true;
        });
      });

      var rruleProp = get('RRULE');
      if (!rruleProp) {
        events.push({
          title: title, allDay: ds.allDay, tz: ds.tz,
          y: ds.y, m: ds.m, d: ds.d, H: ds.H, M: ds.M, S: ds.S,
          startMs: ds.ms, endMs: ds.ms + durationMs
        });
        return;
      }

      var rule = parseRule(rruleProp.value);
      var interval = Math.max(1, parseInt(rule.INTERVAL || '1', 10));
      var countLimit = rule.COUNT ? parseInt(rule.COUNT, 10) : Infinity;
      var until = rule.UNTIL ? parsePropDate({ value: rule.UNTIL, params: {} }) : null;
      var startDate = Date.UTC(ds.y, ds.m - 1, ds.d);
      var cursor = startDate;
      var maxDays = 20000;
      var futureCount = 0;
      var seenCount = 0;
      var nowMs = Date.now();
      var windowEnd = Math.max(nowMs + 3 * 366 * DAY_MS, ds.ms + 366 * DAY_MS);

      for (var i = 0; i < maxDays; i++, cursor += DAY_MS) {
        if (seenCount >= countLimit) break;
        if (cursor > windowEnd && cursor > startDate) break;
        if (!dayMatchesRule(cursor, startDate, ds, rule)) continue;

        var cy = new Date(cursor).getUTCFullYear();
        var cm = new Date(cursor).getUTCMonth() + 1;
        var cd = new Date(cursor).getUTCDate();
        var startMs;
        if (ds.allDay) startMs = zonedToUtc(cy, cm, cd, 0, 0, 0, REGINA);
        else if (ds.tz === 'UTC') startMs = Date.UTC(cy, cm - 1, cd, ds.H, ds.M, ds.S);
        else startMs = zonedToUtc(cy, cm, cd, ds.H, ds.M, ds.S, ds.tz);

        if (until) {
          if (ds.allDay && until.allDay) {
            var untilDate = Date.UTC(until.y, until.m - 1, until.d);
            if (cursor > untilDate) break;
          } else if (startMs > until.ms) {
            break;
          }
        }

        seenCount++;
        var key;
        if (ds.allDay) key = dateKeyFromFields(cy, cm, cd, 0, 0, 0, true);
        else if (ds.tz === 'UTC') key = dateKeyFromFields(cy, cm, cd, 0, 0, 0, false, startMs);
        else key = dateKeyFromFields(cy, cm, cd, ds.H, ds.M, ds.S, false);
        if (exdates[key]) continue;

        var endMs = startMs + durationMs;
        if (endMs > nowMs) {
          events.push({
            title: title, allDay: ds.allDay, tz: ds.tz,
            y: cy, m: cm, d: cd, H: ds.H, M: ds.M, S: ds.S,
            startMs: startMs, endMs: endMs
          });
          futureCount++;
          if (futureCount >= 8) break;
        }
      }
    };

    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      if (line === 'BEGIN:VEVENT') {
        inEvent = true; inAlarm = false; props = [];
      } else if (line === 'END:VEVENT') {
        if (inEvent) finish();
        inEvent = false; inAlarm = false; props = [];
      } else if (inEvent) {
        if (line === 'BEGIN:VALARM') { inAlarm = true; continue; }
        if (line === 'END:VALARM') { inAlarm = false; continue; }
        if (inAlarm) continue;
        var prop = parseLine(line);
        if (prop) props.push(prop);
      }
    }
    return events;
  }

  function nextEvents(text, nowMs, labels) {
    if (nowMs == null) nowMs = Date.now();
    var nowParts = getPartsInZone(nowMs, REGINA);
    var todayStart = zonedToUtc(nowParts.y, nowParts.m, nowParts.d, 0, 0, 0, REGINA);
    var events = parseIcsEvents(text, labels && labels.templeEvent).filter(function (ev) {
      return ev.startMs >= todayStart && ev.endMs > nowMs;
    });
    events.sort(function (a, b) {
      if (a.startMs !== b.startMs) return a.startMs - b.startMs;
      return a.title < b.title ? -1 : (a.title > b.title ? 1 : 0);
    });
    return events.slice(0, EVENT_LIMIT);
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { parseIcsEvents: parseIcsEvents, nextEvents: nextEvents };
  }
  if (typeof document === 'undefined') return;

  var list = document.querySelector('[data-events-list]');
  if (!list) return;

  var card = list.closest ? list.closest('.hero-events') : null;
  var getLabel = function (name, fallback) {
    var value = card ? card.getAttribute('data-label-' + name) : '';
    return value ? value : fallback;
  };
  var labels = {
    allDay: getLabel('all-day', 'All day'),
    noEvents: getLabel('no-events', 'No upcoming events are listed right now.'),
    error: getLabel('error', 'See the events calendar for the latest dates.'),
    ends: getLabel('ends', 'ends'),
    templeEvent: getLabel('temple-event', 'Temple event')
  };
  var pageLang = (document.documentElement.getAttribute('lang') || 'en').toLowerCase();
  var L10N = {
    en: {
      months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      weekdays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      time: function (p) {
        var h = p.H % 12; if (h === 0) h = 12;
        return h + ':' + pad(p.M) + ' ' + (p.H < 12 ? 'AM' : 'PM');
      }
    },
    bn: {
      months: ['জানু', 'ফেব', 'মার্চ', 'এপ্রি', 'মে', 'জুন', 'জুলা', 'আগ', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে'],
      weekdays: ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'],
      time: function (p) {
        var h = p.H % 12; if (h === 0) h = 12;
        var word = p.H < 12 ? 'সকাল' : (p.H < 16 ? 'দুপুর' : (p.H < 18 ? 'বিকাল' : 'সন্ধ্যা'));
        return word + ' ' + h + ':' + pad(p.M);
      }
    },
    th: {
      months: ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'],
      weekdays: ['วันอาทิตย์', 'วันจันทร์', 'วันอังคาร', 'วันพุธ', 'วันพฤหัสบดี', 'วันศุกร์', 'วันเสาร์'],
      time: function (p) {
        return pad(p.H) + ':' + pad(p.M) + ' น.';
      }
    },
    si: {
      months: ['ජන', 'පෙබ', 'මාර්', 'අප්‍රේ', 'මැයි', 'ජූනි', 'ජූලි', 'අගෝ', 'සැප්', 'ඔක්', 'නොවැ', 'දෙසැ'],
      weekdays: ['ඉරිදා', 'සඳුදා', 'අඟහරුවාදා', 'බදාදා', 'බ්‍රහස්පතින්දා', 'සිකුරාදා', 'සෙනසුරාදා'],
      time: function (p) {
        var h = p.H % 12; if (h === 0) h = 12;
        return (p.H < 12 ? 'පෙ.ව.' : 'ප.ව.') + ' ' + h + ':' + pad(p.M);
      }
    }
  };
  var l10n = L10N[pageLang] || L10N.en;
  function monthDay(parts) {
    return l10n.months[parts.m - 1] + ' ' + parts.d;
  }

  function setStatus(message) {
    list.textContent = '';
    var li = document.createElement('li');
    li.className = 'hero-events-status';
    li.textContent = message;
    list.appendChild(li);
  }

  function render(events) {
    list.textContent = '';
    if (!events.length) {
      setStatus(labels.noEvents);
      return;
    }
    events.forEach(function (ev) {
      var startParts = ev.allDay ? ev : getPartsInZone(ev.startMs, REGINA);
      var dateParts = { y: startParts.y, m: startParts.m, d: startParts.d };
      var dateObj = new Date(Date.UTC(dateParts.y, dateParts.m - 1, dateParts.d));
      var weekday = l10n.weekdays[dateObj.getUTCDay()];
      var timeLine;
      if (ev.allDay) {
        timeLine = labels.allDay;
      } else {
        var startTime = l10n.time(getPartsInZone(ev.startMs, REGINA));
        var endTime = ev.endMs > ev.startMs ? l10n.time(getPartsInZone(ev.endMs, REGINA)) : '';
        var endDate = monthDay(getPartsInZone(ev.endMs, REGINA));
        timeLine = startTime + (endTime ? ' – ' + endTime : '') +
          (endDate !== monthDay(dateParts) ? ' · ' + labels.ends + ' ' + endDate : '');
      }

      var item = document.createElement('li');
      item.className = 'hero-events-item';

      var date = document.createElement('time');
      date.className = 'hero-events-date';
      date.setAttribute('datetime', dateParts.y + '-' + pad(dateParts.m) + '-' + pad(dateParts.d));
      var month = document.createElement('span');
      month.className = 'hero-events-month';
      month.textContent = l10n.months[dateParts.m - 1];
      var day = document.createElement('span');
      day.className = 'hero-events-day';
      day.textContent = String(dateParts.d);
      date.appendChild(month);
      date.appendChild(day);

      var info = document.createElement('div');
      info.className = 'hero-events-info';
      var name = document.createElement('p');
      name.className = 'hero-events-name';
      name.textContent = ev.title;
      var when = document.createElement('p');
      when.className = 'hero-events-time';
      when.textContent = weekday + ' · ' + timeLine;
      info.appendChild(name);
      info.appendChild(when);

      item.appendChild(date);
      item.appendChild(info);
      list.appendChild(item);
    });
  }

  function load() {
    var urls = [
      'https://proxy.cors.dev/' + CALENDAR_URL,
      'https://api.allorigins.win/raw?url=' + encodeURIComponent(CALENDAR_URL)
    ];
    var tryNext = function (i) {
      if (i >= urls.length) return Promise.reject(new Error('No calendar proxy available'));
      return window.fetch(urls[i], { credentials: 'omit', cache: 'no-store' })
        .then(function (response) {
          if (!response.ok) throw new Error('Calendar request failed');
          return response.text();
        })
        .then(function (text) {
          if (text.indexOf('BEGIN:VCALENDAR') === -1) throw new Error('Calendar data missing');
          return text;
        })
        .catch(function () { return tryNext(i + 1); });
    };
    return tryNext(0);
  }

  load().then(function (text) {
    render(nextEvents(text, Date.now(), labels));
  }).catch(function () {
    setStatus(labels.error);
  });
})();
