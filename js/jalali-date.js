/** Jalali calendar (jalaali-js v1.2.0), Asia/Tehran — mirrors domain JalaliConverter. */
(function (global) {
  'use strict';

  var TEHRAN = 'Asia/Tehran';
  var breaks = [
    -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210,
    1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178,
  ];

  var trunc = Math.trunc || function (x) {
    return x < 0 ? Math.ceil(x) : Math.floor(x);
  };

  function div(a, b) { return trunc(a / b); }
  function mod(a, b) { return a - div(a, b) * b; }

  function jalCal(jy, withoutLeap) {
    var bl = breaks.length;
    var gy = jy + 621;
    var leapJ = -14;
    var jp = breaks[0];
    var jump = 0;
    var jm;
    var n;
    var i = 1;
    while (i < bl) {
      jm = breaks[i];
      jump = jm - jp;
      if (jy < jm) break;
      leapJ += div(jump, 33) * 8 + div(mod(jump, 33), 4);
      jp = jm;
      i++;
    }
    n = jy - jp;
    leapJ += div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
    if (mod(jump, 33) === 4 && jump - n === 4) leapJ++;
    var leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
    var march = 20 + leapJ - leapG;
    if (withoutLeap) return { gy: gy, march: march };
    var n2 = n;
    if (jump - n2 < 6) n2 = n2 - jump + div(jump + 4, 33) * 33;
    var leap = mod(mod(n2 + 1, 33) - 1, 4);
    if (leap === -1) leap = 4;
    return { leap: leap, gy: gy, march: march };
  }

  function g2d(gy, gm, gd) {
    var d = div((gy + div(gm - 8, 6) + 100100) * 1461, 4) +
      div(153 * mod(gm + 9, 12) + 2, 5) +
      gd - 34840408;
    d -= div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4);
    return d + 752;
  }

  function d2g(jdn) {
    var j = 4 * jdn + 139361631;
    j += div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
    var i = div(mod(j, 1461), 4) * 5 + 308;
    var gd = div(mod(i, 153), 5) + 1;
    var gm = mod(div(i, 153), 12) + 1;
    var gy = div(j, 1461) - 100100 + div(8 - gm, 6);
    return { gy: gy, gm: gm, gd: gd };
  }

  function j2d(jy, jm, jd) {
    var r = jalCal(jy, true);
    return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
  }

  function d2j(jdn) {
    var g = d2g(jdn);
    var jy = g.gy - 621;
    var r = jalCal(jy, false);
    var jdn1f = g2d(g.gy, 3, r.march);
    var k = jdn - jdn1f;
    if (k >= 0) {
      if (k <= 185) {
        return { year: jy, month: 1 + div(k, 31), day: mod(k, 31) + 1 };
      }
      k -= 186;
    } else {
      jy -= 1;
      k += 179;
      if (r.leap === 1) k += 1;
    }
    return { year: jy, month: 7 + div(k, 30), day: mod(k, 30) + 1 };
  }

  function fromGregorian(gy, gm, gd) {
    return d2j(g2d(gy, gm, gd));
  }

  function gregorianYmdInTehran(when) {
    var d = when || new Date();
    var parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: TEHRAN,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(d);
    var gy = 0;
    var gm = 0;
    var gd = 0;
    parts.forEach(function (p) {
      if (p.type === 'year') gy = parseInt(p.value, 10);
      if (p.type === 'month') gm = parseInt(p.value, 10);
      if (p.type === 'day') gd = parseInt(p.value, 10);
    });
    return { gy: gy, gm: gm, gd: gd };
  }

  function todayInTehran(when) {
    var g = gregorianYmdInTehran(when);
    return fromGregorian(g.gy, g.gm, g.gd);
  }

  function jalaliYearInTehran(when) {
    when = when || new Date();
    try {
      var fmt = new Intl.DateTimeFormat('en-u-ca-persian', {
        timeZone: TEHRAN,
        year: 'numeric',
      });
      if (fmt.formatToParts) {
        var parts = fmt.formatToParts(when);
        for (var i = 0; i < parts.length; i++) {
          if (parts[i].type === 'year') {
            return parseInt(parts[i].value, 10);
          }
        }
      }
      var match = fmt.format(when).match(/\d{4}/);
      if (match) return parseInt(match[0], 10);
    } catch (ignored) { /* algorithm fallback */ }
    return todayInTehran(when).year;
  }

  function setFooterJalaliYear() {
    var el = document.getElementById('footer-year');
    if (!el) return;
    el.textContent = toPersianDigits(String(jalaliYearInTehran()));
  }

  function toPersianDigits(input) {
    var map = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
    return String(input).replace(/[0-9]/g, function (c) {
      return map[c.charCodeAt(0) - 48];
    });
  }

  global.PishfactorJalali = {
    fromGregorian: fromGregorian,
    todayInTehran: todayInTehran,
    jalaliYearInTehran: jalaliYearInTehran,
    toPersianDigits: toPersianDigits,
    setFooterJalaliYear: setFooterJalaliYear,
  };

  setFooterJalaliYear();
  global.addEventListener('load', setFooterJalaliYear);
})(typeof window !== 'undefined' ? window : this);