/* ============================================================
   THALIBARI TIFFIN — shared module
   1. window.Site: helpers, theme, toasts, overlays (one shared
      scrim), reveal, and the site chrome (header, full-screen
      mobile menu, footer, WhatsApp bubble, back-to-top).
   2. window.Planner: the weekly meal plan (price, portion,
      schedule, validation, WhatsApp message), saved in
      localStorage and shared by every page.
   Loaded after config.js and data.js on every page.
   ============================================================ */
(function () {
  'use strict';

  var CFG = window.CONFIG || {};
  var DATA = window.DATA || {};
  var KEYS = CFG.storageKeys || {};
  var DEL = CFG.delivery || {};
  var BRAND = CFG.brand || {};

  /* ================= helpers ================= */
  function esc(value) {
    return String(value === null || value === undefined ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function read(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      if (raw === null || raw === undefined || raw === '') return fallback;
      var parsed = JSON.parse(raw);
      return parsed === null || parsed === undefined ? fallback : parsed;
    } catch (err) { return fallback; }
  }
  function write(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); return true; } catch (err) { return false; }
  }
  function remove(key) { try { window.localStorage.removeItem(key); } catch (err) { /* private mode */ } }
  function pad(n) { return String(n).padStart(2, '0'); }
  function money(n) {
    var v = Math.round(Number(n) || 0);
    var t;
    try { t = Math.abs(v).toLocaleString(CFG.numberLocale || 'en-IN'); } catch (err) { t = String(Math.abs(v)); }
    return (v < 0 ? '−' : '') + (CFG.currency || '৳') + t;
  }
  function photo(id, w) {
    if (!id) return '/assets/img/fallback.svg';
    if (/^https?:|^\//.test(id)) return id;
    return 'https://images.unsplash.com/' + id + '?w=' + (w || 800) + '&q=80&auto=format&fit=crop';
  }
  function param(name) { try { return new URLSearchParams(window.location.search).get(name); } catch (err) { return null; } }
  function isoDay(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseDay(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    if (!m) return null;
    var d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return isNaN(d.getTime()) || d.getMonth() !== Number(m[2]) - 1 ? null : d;
  }
  function today() { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }
  function addDays(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  var WD = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  function weekdayId(d) { return WD[d.getDay()]; }
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function formatDate(iso, withYear) {
    var d = typeof iso === 'string' ? parseDay(iso) : iso;
    if (!d) return '';
    var day = dayInfo(weekdayId(d));
    return (day ? day.short : '') + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()] + (withYear ? ' ' + d.getFullYear() : '');
  }
  function ref() {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '';
    for (var i = 0; i < 4; i++) s += chars.charAt(Math.floor(Math.random() * chars.length));
    var d = new Date();
    return (CFG.refPrefix || 'TF') + '-' + String(d.getFullYear()).slice(2) + pad(d.getMonth() + 1) + pad(d.getDate()) + '-' + s;
  }
  function waUrl(message) {
    var number = String(CFG.whatsappNumber || '').replace(/\D/g, '');
    return 'https://wa.me/' + number + (message ? '?text=' + encodeURIComponent(message) : '');
  }
  function icons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      try { window.lucide.createIcons(); } catch (err) { /* ignore */ }
    }
  }
  function reduced() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function flip(el, text) {
    if (!el) return;
    if (el.textContent === text) return;
    el.textContent = text;
    if (reduced()) return;
    el.classList.remove('flip'); void el.offsetWidth; el.classList.add('flip');
  }
  function findBy(list, id) {
    list = Array.isArray(list) ? list : [];
    for (var i = 0; i < list.length; i++) if (list[i] && list[i].id === id) return list[i];
    return null;
  }

  /* ================= data lookups ================= */
  function dayInfo(id) { return findBy(DATA.days, id); }
  function mealInfo(id) { return findBy(DATA.meals, id); }
  function dish(id) { return findBy(DATA.dishes, id); }
  function zone(id) { return findBy(DATA.zones, id); }
  function addon(id) { return findBy(DATA.addons, id); }
  function portion(id) { return findBy(DATA.portions, id); }
  function spice(id) { return findBy(DATA.spiceLevels, id); }
  function dishesFor(day, meal) {
    return (DATA.dishes || []).filter(function (d) { return d.day === day && (!meal || d.meal === meal); });
  }
  function mainFor(day, meal) {
    var list = dishesFor(day, meal);
    for (var i = 0; i < list.length; i++) if (list[i].role === 'main') return list[i];
    return list[0] || null;
  }
  function closure(iso) {
    var list = DATA.closures || [];
    for (var i = 0; i < list.length; i++) if (list[i].date === iso) return list[i];
    return null;
  }
  function spiceDots(level) {
    var n = Math.max(0, Math.min(3, Number(level) || 0));
    var out = '<span class="spice" aria-label="Spice ' + n + ' of 3" role="img">';
    for (var i = 1; i <= 3; i++) out += '<i class="spice-dot' + (i <= n ? ' is-on' : '') + '" aria-hidden="true"></i>';
    return out + '</span>';
  }
  function vegDot(veg) {
    return '<span class="veg-mark ' + (veg ? 'is-veg' : 'is-nonveg') + '"><span class="veg-sq" aria-hidden="true"></span>' + (veg ? 'Veg' : 'Non-veg') + '</span>';
  }
  function portionText(d, por) {
    por = por || portion('regular') || { riceExtra: 0, rotiExtra: 0 };
    var parts = [];
    var grain = /khichuri/i.test(d.name) ? 'khichuri' : /tehari/i.test(d.name) ? 'tehari' : /polao/i.test(d.name) ? 'polao' : 'rice';
    if (d.riceGrams) parts.push((d.riceGrams + (por.riceExtra || 0)) + ' g ' + grain);
    if (d.roti) parts.push((d.roti + (por.rotiExtra || 0)) + ' roti');
    if (d.curryPieces) parts.push(d.curryPieces + ' ' + (d.curryPieces > 1 ? 'pieces' : 'piece') + (d.pieceNote ? ' (' + d.pieceNote + ')' : ''));
    else if (d.pieceNote) parts.push(d.pieceNote);
    return parts.join(' · ');
  }

  /* ================= theme ================= */
  var THEME_KEY = KEYS.theme || 'tf.theme.v1';
  var THEME_META = { light: '#FBF4E7', dark: '#1A120D' };
  function currentTheme() { return document.documentElement.classList.contains('dark') ? 'dark' : 'light'; }
  function setMetaTheme() {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', THEME_META[currentTheme()]);
  }
  function syncThemeButtons() {
    var dark = currentTheme() === 'dark';
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
      btn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    });
    document.querySelectorAll('[data-logo]').forEach(function (img) {
      img.setAttribute('src', dark ? '/assets/img/logo-dark.svg' : '/assets/img/logo-light.svg');
    });
  }
  function applyTheme(mode, persist) {
    var root = document.documentElement;
    if (!reduced()) root.classList.add('theme-fading');
    root.classList.toggle('dark', mode === 'dark');
    if (persist) { try { window.localStorage.setItem(THEME_KEY, mode); } catch (err) { /* ignore */ } }
    setMetaTheme();
    syncThemeButtons();
    window.clearTimeout(applyTheme.t);
    applyTheme.t = window.setTimeout(function () { root.classList.remove('theme-fading'); }, 320);
  }
  function initTheme() {
    var saved = null;
    try { saved = window.localStorage.getItem(THEME_KEY); } catch (err) { /* ignore */ }
    var mode = saved === 'dark' || saved === 'light' ? saved :
      (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', mode === 'dark');
    setMetaTheme();
    if (!saved && window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      var onChange = function (e) {
        var still = null;
        try { still = window.localStorage.getItem(THEME_KEY); } catch (err) { /* ignore */ }
        if (!still) applyTheme(e.matches ? 'dark' : 'light', false);
      };
      if (mq.addEventListener) mq.addEventListener('change', onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }
  }

  /* ================= toast ================= */
  var toastTimer;
  function toast(message, kind) {
    var el = document.getElementById('toast');
    if (!el) return;
    var icon = kind === 'error' ? 'triangle-alert' : (kind === 'info' ? 'info' : 'circle-check');
    el.innerHTML = '<i data-lucide="' + icon + '" class="h-4 w-4 shrink-0" aria-hidden="true"></i><span>' + esc(message) + '</span>';
    el.className = 'toast is-on' + (kind === 'error' ? ' is-error' : '');
    icons();
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { el.className = 'toast'; }, 3600);
  }

  /* ================= overlays (one shared scrim) ================= */
  var stack = [];
  function focusables(container) {
    return Array.prototype.slice.call(container.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter(function (el) { return !el.closest('[hidden]'); });
  }
  function scrim() { return document.getElementById('scrim'); }
  function syncScrim() {
    var s = scrim();
    if (!s) return;
    if (stack.length) {
      s.hidden = false;
      s.style.zIndex = '';
      window.requestAnimationFrame(function () { s.classList.add('is-on'); });
    } else {
      s.classList.remove('is-on');
      window.setTimeout(function () { if (!stack.length) s.hidden = true; }, 260);
    }
  }
  function openOverlay(id, trigger) {
    var panel = document.getElementById(id);
    if (!panel) return;
    for (var i = 0; i < stack.length; i++) if (stack[i].id === id) return;
    stack.push({ id: id, panel: panel, trigger: trigger || document.activeElement });
    panel.hidden = false;
    panel.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
    document.querySelectorAll('[data-open="' + id + '"]').forEach(function (b) { b.setAttribute('aria-expanded', 'true'); });
    syncScrim();
    window.requestAnimationFrame(function () {
      panel.classList.add('is-open');
      var target = panel.querySelector('[data-autofocus]') || focusables(panel)[0] || panel;
      try { target.focus({ preventScroll: true }); } catch (err) { target.focus(); }
    });
    document.dispatchEvent(new CustomEvent('overlay:opened', { detail: { id: id } }));
  }
  function closeOverlay(id) {
    if (!stack.length) return;
    var index = stack.length - 1;
    if (id) {
      index = -1;
      for (var i = stack.length - 1; i >= 0; i--) if (stack[i].id === id) { index = i; break; }
      if (index < 0) return;
    }
    var entry = stack.splice(index, 1)[0];
    entry.panel.classList.remove('is-open');
    entry.panel.setAttribute('aria-hidden', 'true');
    document.querySelectorAll('[data-open="' + entry.id + '"]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    window.setTimeout(function () { if (!entry.panel.classList.contains('is-open')) entry.panel.hidden = true; }, 320);
    if (!stack.length) document.body.classList.remove('is-locked');
    syncScrim();
    var t = entry.trigger;
    if (t && typeof t.focus === 'function' && document.contains(t)) {
      try { t.focus({ preventScroll: true }); } catch (err) { t.focus(); }
    }
    document.dispatchEvent(new CustomEvent('overlay:closed', { detail: { id: entry.id } }));
  }
  document.addEventListener('keydown', function (e) {
    if (!stack.length) return;
    var top = stack[stack.length - 1];
    if (e.key === 'Escape') { e.preventDefault(); closeOverlay(); return; }
    if (e.key !== 'Tab') return;
    var list = focusables(top.panel);
    if (!list.length) { e.preventDefault(); return; }
    var first = list[0], last = list[list.length - 1];
    if (e.shiftKey && (document.activeElement === first || !top.panel.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (document.activeElement === last || !top.panel.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
  });
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.id === 'scrim') { closeOverlay(); return; }
    var opener = t.closest('[data-open]');
    if (opener) { e.preventDefault(); openOverlay(opener.getAttribute('data-open'), opener); return; }
    var closer = t.closest('[data-close]');
    if (closer) {
      var href = closer.getAttribute('href');
      if (closer.tagName === 'A' && href && href.charAt(0) !== '#') { closeOverlay(closer.getAttribute('data-close') || undefined); return; }
      if (closer.tagName === 'A' && href && href.charAt(0) === '#') { closeOverlay(closer.getAttribute('data-close') || undefined); return; }
      e.preventDefault();
      closeOverlay(closer.getAttribute('data-close') || undefined);
      return;
    }
    var toggler = t.closest('[data-theme-toggle]');
    if (toggler) { e.preventDefault(); applyTheme(currentTheme() === 'dark' ? 'light' : 'dark', true); return; }
    var top = t.closest('[data-to-top]');
    if (top) { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }); var m = document.getElementById('main'); if (m) { try { m.focus({ preventScroll: true }); } catch (err) { /* ignore */ } } }
  });

  /* ================= reveal ================= */
  function reveal(root) {
    var els = (root || document).querySelectorAll('[data-reveal]:not(.is-in)');
    if (!els.length) return;
    if (!('IntersectionObserver' in window) || reduced()) { els.forEach(function (el) { el.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ================= Planner ================= */
  var PLAN_KEY = KEYS.plan || 'tf.plan.v1';
  var DAY_IDS = (DATA.days || []).map(function (d) { return d.id; });
  var MEAL_IDS = ['lunch', 'dinner'];
  var LENGTHS = ['trial', 'weekly', 'monthly'];
  var PHONE = /^01[3-9]\d{8}$/;
  var listeners = [];

  function defaults() {
    return {
      length: 'weekly', meals: ['lunch'], days: ['sat', 'sun', 'mon', 'tue', 'wed', 'thu'],
      swaps: {}, spice: 'medium', portion: 'regular', addons: {},
      zone: '', slots: { lunch: '', dinner: '' }, start: '',
      name: '', phone: '', address: '', note: '', consent: false
    };
  }
  function str(v, max) { return typeof v === 'string' ? v.slice(0, max || 300) : ''; }

  /** Drops unknown ids and wrong types from stored or restored data. */
  function sanitize(raw) {
    var s = defaults();
    if (!raw || typeof raw !== 'object') return s;
    if (LENGTHS.indexOf(raw.length) > -1) s.length = raw.length;
    if (Array.isArray(raw.meals)) s.meals = MEAL_IDS.filter(function (m) { return raw.meals.indexOf(m) > -1; });
    if (Array.isArray(raw.days)) s.days = DAY_IDS.filter(function (d) { return raw.days.indexOf(d) > -1; });
    if (raw.swaps && typeof raw.swaps === 'object') {
      var used = 0;
      Object.keys(raw.swaps).forEach(function (key) {
        var p = key.split('-'), to = dish(raw.swaps[key]);
        if (p.length !== 2 || DAY_IDS.indexOf(p[0]) < 0 || MEAL_IDS.indexOf(p[1]) < 0) return;
        if (!to || to.role !== 'main' || to.meal !== p[1]) return;
        var base = mainFor(p[0], p[1]);
        if (base && base.id === to.id) return;
        if (used >= (DEL.maxSwapsPerWeek || 3)) return;
        s.swaps[key] = to.id; used++;
      });
    }
    if (spice(raw.spice)) s.spice = raw.spice;
    if (portion(raw.portion)) s.portion = raw.portion;
    if (raw.addons && typeof raw.addons === 'object') {
      Object.keys(raw.addons).forEach(function (id) {
        var a = addon(id), q = Math.round(Number(raw.addons[id]) || 0);
        if (a && q > 0) s.addons[id] = Math.min(a.max || 1, q);
      });
    }
    var z = zone(raw.zone);
    if (z) s.zone = z.id;
    if (raw.slots && typeof raw.slots === 'object' && z) {
      MEAL_IDS.forEach(function (m) {
        var sl = findBy(z.slots, raw.slots[m]);
        if (sl && sl.meal === m) s.slots[m] = sl.id;
      });
    }
    if (parseDay(raw.start)) s.start = raw.start;
    s.name = str(raw.name, 80); s.phone = str(raw.phone, 20); s.address = str(raw.address, 240); s.note = str(raw.note, 300);
    return s;
  }

  var state = sanitize((read(PLAN_KEY, null) || {}).state);

  function persist() {
    var copy = JSON.parse(JSON.stringify(state));
    delete copy.consent;
    write(PLAN_KEY, { v: 1, savedAt: new Date().toISOString(), state: copy });
  }
  function emit(reason) {
    persist();
    listeners.slice().forEach(function (fn) { try { fn(get(), reason); } catch (err) { /* keep others running */ } });
  }
  function get() { return JSON.parse(JSON.stringify(state)); }

  function mealKey(meals) { return meals.length === 2 ? 'both' : meals[0]; }
  function mealsLabel(meals) {
    if (!meals.length) return 'No meal';
    return meals.length === 2 ? 'Lunch + dinner' : (mealInfo(meals[0]) || {}).label;
  }
  function planFor(length, meals) {
    if (!meals || !meals.length) return null;
    var key = mealKey(meals);
    var daily = DATA.dailyPrice || {};
    if (length === 'trial') {
      var price = {};
      meals.forEach(function (m) { price[m] = daily[m] || 0; });
      var sum = 0; meals.forEach(function (m) { sum += price[m]; });
      return { id: 'trial-' + key, length: 'trial', trial: true, name: (DEL.trialDays || 2) + '-day trial · ' + mealsLabel(meals).toLowerCase(),
        meals: meals.slice(), weeks: 0, lengthDays: DEL.trialDays || 2, pricePerMeal: Math.round(sum / meals.length), priceByMeal: price, features: [] };
    }
    var p = findBy(DATA.plans, length + '-' + key);
    if (!p) return null;
    var byMeal = {};
    p.meals.forEach(function (m) { byMeal[m] = p.pricePerMeal; });
    return Object.assign({}, p, { priceByMeal: byMeal });
  }
  function plan() { return planFor(state.length, state.meals); }
  function planById(id) {
    var p = findBy(DATA.plans, id);
    if (p) return planFor(p.length, p.meals);
    var m = /^trial-(lunch|dinner|both)$/.exec(String(id || ''));
    if (m) return planFor('trial', m[1] === 'both' ? ['lunch', 'dinner'] : [m[1]]);
    return null;
  }
  /** Saving per meal against buying the same boxes day by day. */
  function saving(p) {
    if (!p || p.trial) return { amount: 0, pct: 0 };
    var daily = DATA.dailyPrice || {}, d = 0;
    p.meals.forEach(function (m) { d += daily[m] || 0; });
    d = d / p.meals.length;
    var amt = Math.round(d - p.pricePerMeal);
    return { amount: amt, pct: d ? Math.round(amt / d * 100) : 0 };
  }
  function fromPrice() {
    var low = 0;
    (DATA.plans || []).forEach(function (p) { if (!low || p.pricePerMeal < low) low = p.pricePerMeal; });
    return low;
  }

  function swapsUsed() { return Object.keys(state.swaps).length; }
  function maxSwaps() { return DEL.maxSwapsPerWeek || 3; }
  function dishOn(day, meal) {
    var sw = state.swaps[day + '-' + meal];
    return (sw && dish(sw)) || mainFor(day, meal);
  }
  function deliveryCount() {
    if (state.length === 'trial') return state.days.length ? (DEL.trialDays || 2) : 0;
    var p = plan();
    return p ? p.weeks * state.days.length : 0;
  }
  function cutoffHours(z) { return (z && Number(z.cutoff)) || DEL.cutoffHoursBeforeSlot || 10; }
  function slotStart(meal) {
    var z = zone(state.zone);
    var sl = z ? findBy(z.slots, state.slots[meal]) : null;
    if (!sl && z) sl = (z.slots || []).filter(function (x) { return x.meal === meal; })[0];
    return sl ? sl.start : (meal === 'lunch' ? '12:30' : '19:30');
  }
  function atTime(d, hhmm) {
    var p = String(hhmm).split(':');
    return new Date(d.getFullYear(), d.getMonth(), d.getDate(), Number(p[0]) || 0, Number(p[1]) || 0);
  }
  /** First calendar day whose earliest chosen slot is still beyond the cut-off. */
  function earliestStart() {
    var now = new Date(), z = zone(state.zone), hrs = cutoffHours(z);
    var meals = state.meals.length ? state.meals : ['lunch'];
    var t = today();
    for (var i = 0; i <= (DEL.startWithinDays || 30) + 2; i++) {
      var d = addDays(t, i);
      var ok = meals.every(function (m) { return atTime(d, slotStart(m)).getTime() - hrs * 3600000 > now.getTime(); });
      if (ok) return isoDay(d);
    }
    return isoDay(addDays(t, 1));
  }
  function latestStart() { return isoDay(addDays(today(), DEL.startWithinDays || 30)); }
  /** Delivery dates from the start date, on the chosen weekdays, skipping kitchen closures. */
  function schedule() {
    var n = deliveryCount();
    var out = { dates: [], skipped: [] };
    if (!n || !state.days.length) return out;
    var start = parseDay(state.start) || parseDay(earliestStart());
    for (var i = 0; i < 400 && out.dates.length < n; i++) {
      var d = addDays(start, i), iso = isoDay(d);
      if (state.days.indexOf(weekdayId(d)) < 0) continue;
      var c = closure(iso);
      if (c) { out.skipped.push({ date: iso, label: c.label }); continue; }
      out.dates.push(iso);
    }
    return out;
  }

  function total() {
    var p = plan();
    var out = { ok: false, reason: '', plan: p, days: 0, mealsPerDay: state.meals.length, meals: 0, perMeal: 0, portionExtra: 0,
      food: 0, portionTotal: 0, addonLines: [], addonsTotal: 0, zone: null, deliveryPerDay: 0, delivery: 0, perDay: 0, total: 0,
      saving: 0, schedule: { dates: [], skipped: [] } };
    if (!p) { out.reason = 'Choose lunch, dinner or both to see a price.'; return out; }
    if (!state.days.length) { out.reason = 'Pick at least one delivery day to see a price.'; return out; }
    var n = deliveryCount(), mpd = p.meals.length, por = portion(state.portion) || { price: 0 };
    var perDayFood = 0;
    p.meals.forEach(function (m) { perDayFood += p.priceByMeal[m] || 0; });
    out.days = n; out.mealsPerDay = mpd; out.meals = n * mpd;
    out.perMeal = Math.round(perDayFood / mpd);
    out.portionExtra = por.price || 0;
    out.food = perDayFood * n;
    out.portionTotal = out.portionExtra * out.meals;
    var weeks = p.trial ? 1 : p.weeks;
    Object.keys(state.addons).forEach(function (id) {
      var a = addon(id), q = state.addons[id];
      if (!a || !q) return;
      var mult = a.unit === 'meal' ? out.meals : a.unit === 'day' ? n : weeks;
      var amt = a.price * q * mult;
      out.addonLines.push({ id: id, name: a.name, qty: q, unit: a.unit, price: a.price, mult: mult, amount: amt });
      out.addonsTotal += amt;
    });
    var z = zone(state.zone);
    out.zone = z && z.active ? z : null;
    out.deliveryPerDay = out.zone ? (out.zone.charge || 0) * mpd : 0;
    out.delivery = out.deliveryPerDay * n;
    out.total = out.food + out.portionTotal + out.addonsTotal + out.delivery;
    out.perDay = n ? Math.round(out.total / n) : 0;
    if (!p.trial) {
      var daily = DATA.dailyPrice || {}, dd = 0;
      p.meals.forEach(function (m) { dd += daily[m] || 0; });
      out.saving = Math.max(0, dd * n - out.food);
    }
    out.schedule = schedule();
    out.ok = true;
    return out;
  }

  function phoneNorm(v) { var d = String(v || '').replace(/\D/g, ''); if (d.indexOf('880') === 0) d = d.slice(2); return d; }
  var FIELD_ORDER = ['meals', 'days', 'start', 'zone', 'slot-lunch', 'slot-dinner', 'name', 'phone', 'address', 'consent'];
  /** Returns { ok, errors: {field: message}, order: [fields with errors] }. */
  function validate() {
    var e = {};
    if (!state.meals.length) e.meals = 'Choose lunch, dinner or both.';
    if (!state.days.length) e.days = 'Pick at least one delivery day.';
    var d = parseDay(state.start);
    if (!d) e.start = 'Choose a start date.';
    else if (state.start < earliestStart()) e.start = 'That is past the order cut-off. The earliest start is ' + formatDate(earliestStart(), false) + '.';
    else if (state.start > latestStart()) e.start = 'Plans can start up to ' + (DEL.startWithinDays || 30) + ' days ahead.';
    var z = zone(state.zone);
    if (!z) e.zone = 'Choose your delivery zone.';
    else if (!z.active) e.zone = 'We do not deliver to ' + z.name + ' yet. Ask on WhatsApp to join the waiting list.';
    else {
      state.meals.forEach(function (m) {
        var sl = findBy(z.slots, state.slots[m]);
        if (!sl || sl.meal !== m) e['slot-' + m] = 'Choose a ' + m + ' delivery slot.';
      });
    }
    if (String(state.name).trim().length < 2) e.name = 'Enter your name.';
    if (!PHONE.test(phoneNorm(state.phone))) e.phone = 'Enter an 11-digit Bangladeshi mobile number starting with 01.';
    if (String(state.address).trim().length < (DEL.minAddressLength || 15)) e.address = 'Add house, road and area (at least ' + (DEL.minAddressLength || 15) + ' characters) so the rider can find you.';
    if (!state.consent) e.consent = 'Please confirm you have read the ingredients and terms.';
    var order = FIELD_ORDER.filter(function (k) { return e[k]; });
    return { ok: !order.length, errors: e, order: order };
  }

  function clip(s, n) { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function swapLines() {
    return Object.keys(state.swaps).sort(function (a, b) {
      var pa = a.split('-'), pb = b.split('-');
      return DAY_IDS.indexOf(pa[0]) - DAY_IDS.indexOf(pb[0]) || MEAL_IDS.indexOf(pa[1]) - MEAL_IDS.indexOf(pb[1]);
    }).filter(function (k) { return state.days.indexOf(k.split('-')[0]) > -1 && state.meals.indexOf(k.split('-')[1]) > -1; })
      .map(function (k) { var p = k.split('-'), d = dish(state.swaps[k]); return { key: k, day: p[0], meal: p[1], dish: d }; })
      .filter(function (x) { return x.dish; });
  }
  /** The WhatsApp text in the spec's shape; blank optional parts are skipped. */
  var LIMITS = [{ name: 60, address: 160, note: 220 }, { name: 50, address: 120, note: 120 }, { name: 40, address: 90, note: 60 }, { name: 30, address: 70, note: 0 }];
  function message(reference, t) {
    t = t || total();
    var text = '';
    for (var i = 0; i < LIMITS.length; i++) {
      text = buildMessage(reference, t, LIMITS[i]);
      if (encodeURIComponent(text).length <= 1800) break;
    }
    return text;
  }
  function buildMessage(reference, t, lim) {
    var z = zone(state.zone), p = t.plan;
    var lines = ['🍱 TIFFIN PLAN REQUEST — Ref: ' + reference];
    var who = ['👤 Name: ' + clip(state.name, lim.name), '📞 ' + phoneNorm(state.phone)];
    if (state.address) who.push('📍 Address: ' + clip(state.address, lim.address) + (z ? ' (' + z.name + ')' : ''));
    lines.push(who.join(' · '));
    var wd = DAY_IDS.filter(function (d) { return state.days.indexOf(d) > -1; }).map(function (d) { return dayInfo(d).short; }).join(', ');
    lines.push('🍽️ Plan: ' + p.name + ' · Meals: ' + t.meals + ' · Days: ' + t.days + ' days (' + wd + ')');
    var first = t.schedule.dates[0] || state.start;
    var slots = state.meals.map(function (m) { var sl = z ? findBy(z.slots, state.slots[m]) : null; return sl ? (mealInfo(m).label + ' ' + sl.label) : ''; }).filter(Boolean).join(', ');
    lines.push('🗓️ Starts: ' + formatDate(first, true) + (slots ? ' · ⏰ Slot: ' + slots : ''));
    var prefs = [];
    var sw = swapLines();
    if (sw.length) prefs.push('🥘 Swaps: ' + sw.map(function (x) { return dayInfo(x.day).short + ' ' + x.meal + ' → ' + x.dish.name; }).join(', '));
    var sp = spice(state.spice), por = portion(state.portion);
    prefs.push('🧂 Spice: ' + (sp ? sp.label : 'Medium') + (por && por.id !== 'regular' ? ' · Portion: ' + por.label : ''));
    if (t.addonLines.length) prefs.push('➕ Add-ons: ' + t.addonLines.map(function (a) { return a.name + (a.qty > 1 ? ' ×' + a.qty : '') + ' per ' + a.unit; }).join(', '));
    lines.push(prefs.join(' · '));
    lines.push('💰 Per day: ' + money(t.perDay) + ' · Delivery: ' + money(t.delivery) + ' · Total: ' + money(t.total));
    if (t.schedule.skipped.length) lines.push('⏸️ Kitchen closed, not billed: ' + t.schedule.skipped.map(function (s) { return formatDate(s.date, false); }).join(', '));
    if (lim.note && String(state.note).trim()) lines.push('📝 Note: ' + clip(state.note, lim.note));
    return lines.join('\n');
  }

  function set(patch, reason) {
    var next = Object.assign({}, state, patch);
    state = Object.assign(sanitize(next), { consent: typeof patch.consent === 'boolean' ? patch.consent : state.consent });
    emit(reason || 'set');
  }

  var Planner = {
    get: get,
    plan: plan,
    planFor: planFor,
    planById: planById,
    saving: saving,
    fromPrice: fromPrice,
    mealsLabel: mealsLabel,
    setLength: function (len) { if (LENGTHS.indexOf(len) > -1) set({ length: len }, 'length'); },
    setMeals: function (meals) { set({ meals: Array.isArray(meals) ? meals : [meals] }, 'meals'); },
    toggleMeal: function (meal, on) {
      var m = state.meals.filter(function (x) { return x !== meal; });
      if (on) m.push(meal);
      set({ meals: m }, 'meals');
    },
    setPlan: function (id) {
      var p = planById(id);
      if (!p) return false;
      set({ length: p.length, meals: p.meals.slice() }, 'plan');
      return true;
    },
    setDay: function (day, on) {
      var d = state.days.filter(function (x) { return x !== day; });
      if (on) d.push(day);
      set({ days: d }, 'days');
    },
    setDays: function (days) { set({ days: days }, 'days'); },
    swapsUsed: swapsUsed,
    maxSwaps: maxSwaps,
    dishOn: dishOn,
    /** to = '' removes the swap. Returns { ok, message }. */
    setSwap: function (day, meal, to) {
      var key = day + '-' + meal, sw = Object.assign({}, state.swaps);
      var base = mainFor(day, meal);
      if (!to || (base && base.id === to)) { delete sw[key]; set({ swaps: sw }, 'swaps'); return { ok: true }; }
      var d = dish(to);
      if (!d || d.role !== 'main' || d.meal !== meal) return { ok: false, message: 'That dish is not cooked for ' + meal + '.' };
      if (!sw[key] && swapsUsed() >= maxSwaps()) return { ok: false, message: 'You have used all ' + maxSwaps() + ' swaps for the week. Remove one first.' };
      sw[key] = to;
      set({ swaps: sw }, 'swaps');
      return { ok: true };
    },
    /** "Repeat this dish in my plan": puts a main on another chosen day as a swap. */
    repeat: function (dishId) {
      var d = dish(dishId);
      if (!d) return { ok: false, message: 'Dish not found.' };
      if (d.role !== 'main') return { ok: false, message: d.name + ' comes with its day\'s box and cannot be repeated on its own.' };
      var patch = {};
      if (state.meals.indexOf(d.meal) < 0) patch.meals = state.meals.concat([d.meal]);
      var days = state.days.length ? state.days : defaults().days;
      if (!state.days.length) patch.days = days;
      if (Object.keys(patch).length) set(patch, 'repeat');
      var target = DAY_IDS.filter(function (day) {
        if (days.indexOf(day) < 0) return false;
        var on = dishOn(day, d.meal);
        return on && on.id !== d.id && !state.swaps[day + '-' + d.meal];
      })[0];
      if (!target) {
        var already = DAY_IDS.some(function (day) { return days.indexOf(day) > -1 && dishOn(day, d.meal) && dishOn(day, d.meal).id === d.id && state.swaps[day + '-' + d.meal]; });
        return { ok: false, message: already ? d.name + ' is already repeated in your plan.' : 'No free day left to repeat ' + d.name + '. Add a day or remove a swap.' };
      }
      var r = Planner.setSwap(target, d.meal, d.id);
      if (!r.ok) return r;
      return { ok: true, day: target, message: d.name + ' added on ' + dayInfo(target).label + ' ' + d.meal + '.' };
    },
    setAddon: function (id, qty) {
      var a = addon(id);
      if (!a) return;
      var ad = Object.assign({}, state.addons), q = Math.max(0, Math.min(a.max || 1, Math.round(Number(qty) || 0)));
      if (q) ad[id] = q; else delete ad[id];
      set({ addons: ad }, 'addons');
    },
    setSpice: function (id) { set({ spice: id }, 'spice'); },
    setPortion: function (id) { set({ portion: id }, 'portion'); },
    setZone: function (id) {
      var z = zone(id), slots = { lunch: '', dinner: '' };
      if (z && z.active) MEAL_IDS.forEach(function (m) {
        var keep = findBy(z.slots, state.slots[m]);
        var list = (z.slots || []).filter(function (s) { return s.meal === m; });
        slots[m] = keep && keep.meal === m ? keep.id : (list.length === 1 ? list[0].id : '');
      });
      set({ zone: z ? z.id : '', slots: slots }, 'zone');
    },
    setSlot: function (meal, slotId) { var s = Object.assign({}, state.slots); s[meal] = slotId || ''; set({ slots: s }, 'slot'); },
    setStart: function (iso) { set({ start: parseDay(iso) ? iso : '' }, 'start'); },
    setContact: function (patch) {
      var p = {};
      ['name', 'phone', 'address', 'note', 'consent'].forEach(function (k) { if (k in patch) p[k] = patch[k]; });
      set(p, 'contact');
    },
    restore: function (saved) { state = Object.assign(sanitize(saved), { consent: false }); emit('restore'); },
    total: total,
    validate: validate,
    message: message,
    schedule: schedule,
    earliestStart: earliestStart,
    latestStart: latestStart,
    cutoffHours: cutoffHours,
    phoneNorm: phoneNorm,
    swapLines: swapLines,
    reset: function () { state = defaults(); remove(PLAN_KEY); emit('reset'); },
    onChange: function (fn) { if (typeof fn === 'function') listeners.push(fn); return function () { listeners = listeners.filter(function (x) { return x !== fn; }); }; }
  };

  /* ================= chrome ================= */
  var NAV = [
    { key: 'today', label: 'Today\'s Menu', href: '/#today' },
    { key: 'menu', label: 'Weekly Menu', href: '/menu' },
    { key: 'plans', label: 'Plans', href: '/#plans' },
    { key: 'kitchen', label: 'Kitchen', href: '/#kitchen' },
    { key: 'contact', label: 'Contact', href: '#contact' }
  ];
  function logo() {
    return '<img data-logo src="/assets/img/logo-light.svg" alt="' + esc(BRAND.name) + '" width="168" height="40" class="brand-logo" onerror="this.onerror=null;this.src=\'/assets/img/favicon.svg\'">';
  }
  function themeButton(extra) {
    return '<button type="button" class="icon-btn theme-btn ' + (extra || '') + '" data-theme-toggle aria-pressed="false" aria-label="Switch theme">' +
      '<span class="theme-ico theme-ico-moon" aria-hidden="true"><i data-lucide="moon" class="h-[18px] w-[18px]"></i></span>' +
      '<span class="theme-ico theme-ico-sun" aria-hidden="true"><i data-lucide="sun" class="h-[18px] w-[18px]"></i></span></button>';
  }
  function planChip() {
    var t = total();
    if (!t.ok) return '<a href="/plan" class="plan-chip" data-plan-chip><i data-lucide="utensils-crossed" class="h-4 w-4" aria-hidden="true"></i><span>Build a plan</span></a>';
    return '<a href="/plan" class="plan-chip is-set" data-plan-chip><i data-lucide="utensils-crossed" class="h-4 w-4" aria-hidden="true"></i><span class="plan-chip-name">' + esc(t.plan.name) + '</span><span class="plan-chip-total">' + esc(money(t.total)) + '</span></a>';
  }
  function renderHeader(page) {
    var host = document.getElementById('site-header');
    if (!host) return;
    var active = page === 'menu' ? 'menu' : '';
    host.innerHTML =
      '<a href="#main" class="skip-link">Skip to content</a>' +
      '<header class="site-header" data-header>' +
        '<div class="wrap header-row">' +
          '<a href="/" class="brand-link" aria-label="' + esc(BRAND.name) + ' — home">' + logo() + '</a>' +
          '<nav class="main-nav" aria-label="Main">' +
            NAV.map(function (n) {
              var on = n.key === active;
              return '<a href="' + n.href + '" class="nav-link' + (on ? ' is-active' : '') + '"' + (on ? ' aria-current="page"' : '') + '>' + esc(n.label) + '</a>';
            }).join('') +
          '</nav>' +
          '<div class="header-actions">' +
            '<span class="hidden md:inline-flex" data-chip-host>' + planChip() + '</span>' +
            themeButton('hidden sm:inline-flex') +
            '<a href="' + esc(waUrl(CFG.whatsappHello)) + '" target="_blank" rel="noopener" class="btn btn-wa btn-sm hidden sm:inline-flex"><i data-lucide="message-circle" class="h-4 w-4" aria-hidden="true"></i><span>WhatsApp</span></a>' +
            '<button type="button" class="icon-btn lg:hidden" data-open="mobile-menu" aria-controls="mobile-menu" aria-expanded="false" aria-label="Open menu"><i data-lucide="menu" class="h-5 w-5" aria-hidden="true"></i></button>' +
          '</div>' +
        '</div>' +
      '</header>' +
      '<div class="menu-sheet" id="mobile-menu" hidden aria-hidden="true" role="dialog" aria-modal="true" aria-label="Site menu">' +
        '<div class="menu-sheet-top wrap">' + logo() +
          '<button type="button" class="icon-btn" data-close="mobile-menu" data-autofocus aria-label="Close menu"><i data-lucide="x" class="h-5 w-5" aria-hidden="true"></i></button></div>' +
        '<nav class="wrap menu-sheet-nav" aria-label="Mobile">' +
          NAV.concat([{ key: 'plan', label: 'Build my plan', href: '/plan' }, { key: 'policy', label: 'Policies', href: '/policy' }]).map(function (n, i) {
            return '<a href="' + n.href + '" class="sheet-link" data-close="mobile-menu"><span class="sheet-num">' + pad(i + 1) + '</span><span class="flex-1">' + esc(n.label) + '</span><i data-lucide="arrow-up-right" class="h-5 w-5" aria-hidden="true"></i></a>';
          }).join('') +
        '</nav>' +
        '<div class="wrap menu-sheet-foot">' +
          '<div class="sheet-theme"><div><p class="font-semibold">Appearance</p><p class="text-sm text-muted">Light or dark</p></div>' + themeButton('') + '</div>' +
          '<a href="' + esc(waUrl(CFG.whatsappHello)) + '" target="_blank" rel="noopener" class="btn btn-wa w-full justify-center"><i data-lucide="message-circle" class="h-4 w-4" aria-hidden="true"></i>Message the kitchen</a>' +
          '<p class="text-sm text-muted">' + esc((CFG.hours || {}).kitchen || '') + '</p>' +
        '</div>' +
      '</div>';
  }
  function social(href, icon, label) {
    return '<a href="' + esc(href || '#') + '" class="social-btn" aria-label="' + esc(label) + '" target="_blank" rel="noopener"><i data-lucide="' + icon + '" class="h-4 w-4" aria-hidden="true"></i></a>';
  }
  function renderFooter() {
    var host = document.getElementById('site-footer');
    if (!host) return;
    var s = CFG.social || {}, h = CFG.hours || {};
    host.innerHTML =
      '<footer class="site-footer" id="contact">' +
        '<div class="footer-cloth" aria-hidden="true"></div>' +
        '<div class="wrap">' +
          '<div class="footer-cta">' +
            '<div class="min-w-0"><p class="eyebrow eyebrow-light">' + esc(BRAND.taglineBn || '') + '</p>' +
              '<p class="footer-cta-title">Tomorrow\'s lunch is decided tonight. <em>Let us cook it.</em></p></div>' +
            '<div class="flex flex-wrap gap-3"><a href="/plan" class="btn btn-turmeric">Build my plan<i data-lucide="arrow-right" class="h-4 w-4" aria-hidden="true"></i></a>' +
              '<a href="/menu" class="btn btn-outline-light">See this week\'s menu</a></div>' +
          '</div>' +
          '<div class="footer-grid">' +
            '<div class="footer-brand">' +
              '<a href="/" class="inline-flex" aria-label="' + esc(BRAND.name) + ' — home"><img src="/assets/img/logo-dark.svg" alt="' + esc(BRAND.name) + '" width="168" height="40" class="brand-logo" onerror="this.onerror=null;this.src=\'/assets/img/favicon.svg\'"></a>' +
              '<p class="footer-blurb">A small home kitchen in Mohammadpur cooking up to ' + esc(DEL.maxMealsPerDay || 120) + ' tiffin boxes a day for students, bachelors and offices across west Dhaka.</p>' +
              '<div class="mt-5 flex gap-2">' + social(s.facebook, 'facebook', 'Facebook') + social(s.instagram, 'instagram', 'Instagram') + social(s.youtube, 'youtube', 'YouTube') + '</div>' +
            '</div>' +
            '<div><h2 class="footer-head">Weekly menu</h2><ul class="footer-list">' +
              (DATA.days || []).map(function (d) { return '<li><a href="/menu?day=' + encodeURIComponent(d.id) + '">' + esc(d.label) + ' <span class="bn footer-sub">' + esc(d.bn) + '</span></a></li>'; }).join('') +
            '</ul></div>' +
            '<div><h2 class="footer-head">Plans</h2><ul class="footer-list">' +
              (DATA.plans || []).map(function (p) { return '<li><a href="/plan?plan=' + encodeURIComponent(p.id) + '">' + esc(p.name) + '</a></li>'; }).join('') +
              '<li><a href="/plan?plan=trial-lunch">' + esc((DEL.trialDays || 2) + '-day trial') + '</a></li>' +
            '</ul></div>' +
            '<div><h2 class="footer-head">Help</h2><ul class="footer-list">' +
              '<li><a href="/#zones">Delivery zones</a></li><li><a href="/#faq">Questions</a></li>' +
              '<li><a href="/policy#privacy">Privacy</a></li><li><a href="/policy#terms">Terms</a></li>' +
              '<li><a href="/policy#refund">Refund &amp; pause</a></li><li><a href="/policy#delivery">Delivery policy</a></li>' +
            '</ul></div>' +
            '<div class="footer-visit"><h2 class="footer-head">Kitchen</h2><address>' +
              '<p class="footer-line"><i data-lucide="map-pin" class="h-4 w-4" aria-hidden="true"></i><span>' + esc(CFG.address) + '</span></p>' +
              '<p class="footer-line"><i data-lucide="phone" class="h-4 w-4" aria-hidden="true"></i><a href="tel:' + esc(CFG.phoneHref) + '">' + esc(CFG.phone) + '</a></p>' +
              '<p class="footer-line"><i data-lucide="mail" class="h-4 w-4" aria-hidden="true"></i><a href="mailto:' + esc(CFG.email) + '">' + esc(CFG.email) + '</a></p>' +
              '<p class="footer-line"><i data-lucide="clock" class="h-4 w-4" aria-hidden="true"></i><span>' + esc(h.kitchen) + '<br>' + esc(h.whatsapp) + '</span></p>' +
            '</address></div>' +
          '</div>' +
          '<div class="footer-bottom"><p>© ' + new Date().getFullYear() + ' ' + esc(BRAND.name) + '. Sample theme content; prices in taka.</p>' +
            '<p class="flex flex-wrap items-center gap-4"><a href="/policy">Policies</a><a href="/plan">Build my plan</a></p></div>' +
        '</div>' +
      '</footer>' +
      '<div class="float-stack">' +
        '<button type="button" class="to-top" data-to-top aria-label="Back to top"><i data-lucide="arrow-up" class="h-5 w-5" aria-hidden="true"></i></button>' +
        '<a href="' + esc(waUrl(CFG.whatsappHello)) + '" target="_blank" rel="noopener" class="wa-bubble" aria-label="Chat with ' + esc(BRAND.name) + ' on WhatsApp"><i data-lucide="message-circle" class="h-6 w-6" aria-hidden="true"></i><span class="wa-bubble-label">WhatsApp</span></a>' +
      '</div>' +
      '<div id="scrim" class="scrim" hidden></div>' +
      '<div id="toast" class="toast" role="status" aria-live="polite"></div>';
  }
  function initScroll() {
    var header = document.querySelector('[data-header]');
    var onScroll = function () {
      var y = window.scrollY || 0;
      if (header) header.classList.toggle('is-scrolled', y > 8);
      document.body.classList.toggle('show-top', y > 600);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
  function refreshChip() {
    document.querySelectorAll('[data-chip-host]').forEach(function (h) { h.innerHTML = planChip(); });
    icons();
  }

  window.Site = {
    cfg: CFG, data: DATA, keys: KEYS,
    esc: esc, read: read, write: write, remove: remove, pad: pad, money: money, photo: photo, param: param,
    isoDay: isoDay, parseDay: parseDay, today: today, addDays: addDays, weekdayId: weekdayId, formatDate: formatDate,
    ref: ref, waUrl: waUrl, icons: icons, reduced: reduced, flip: flip, findBy: findBy,
    dayInfo: dayInfo, mealInfo: mealInfo, dish: dish, zone: zone, addon: addon, portion: portion, spice: spice,
    dishesFor: dishesFor, mainFor: mainFor, closure: closure, spiceDots: spiceDots, vegDot: vegDot, portionText: portionText,
    toast: toast, openOverlay: openOverlay, closeOverlay: closeOverlay, reveal: reveal, applyTheme: applyTheme
  };
  window.Planner = Planner;

  /* ================= boot ================= */
  initTheme();
  var page = (document.body && document.body.getAttribute('data-page')) || '';
  renderHeader(page);
  renderFooter();
  syncThemeButtons();
  initScroll();
  Planner.onChange(refreshChip);

  /* Shared labels: <span data-from-price>, <span data-cfg="delivery.maxMealsPerDay">, <a data-wa="text"> */
  document.querySelectorAll('[data-from-price]').forEach(function (el) { el.textContent = money(fromPrice()); });
  document.querySelectorAll('[data-cfg]').forEach(function (el) {
    var path = el.getAttribute('data-cfg').split('.'), v = CFG;
    for (var i = 0; i < path.length && v !== undefined && v !== null; i++) v = v[path[i]];
    if (v !== undefined && v !== null && typeof v !== 'object') el.textContent = String(v);
  });
  document.querySelectorAll('[data-wa]').forEach(function (a) { a.setAttribute('href', waUrl(a.getAttribute('data-wa') || CFG.whatsappHello)); });

  reveal();
  icons();
  if (window.location.hash === '#contact') {
    window.setTimeout(function () { var c = document.getElementById('contact'); if (c && c.scrollIntoView) c.scrollIntoView(); }, 60);
  }
})();
