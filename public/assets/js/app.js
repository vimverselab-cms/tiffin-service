/* ============================================================
   THALIBARI TIFFIN — landing page (/) and weekly menu (/menu)
   Landing: hero strip and carrier, plan cards, today's menu,
   zones and cut-offs, closures, reviews, FAQ.
   Menu: filters, 7 × 2 rotation grid, dish drawer, repeat in
   plan, print. Uses window.Site and window.Planner.
   ============================================================ */
(function () {
  'use strict';
  var S = window.Site, P = window.Planner;
  if (!S || !P) return;
  var C = S.cfg, D = S.data, esc = S.esc;
  var page = document.body.getAttribute('data-page');
  var $ = function (id) { return document.getElementById(id); };
  var todayId = S.weekdayId(S.today());

  function img(d, w, cls, lazy) {
    return '<img src="' + esc(S.photo(d.image, w)) + '" alt="' + esc(d.alt || d.name) + '" width="' + w + '" height="' + Math.round(w * 0.75) + '"' +
      (lazy === false ? '' : ' loading="lazy"') + ' class="' + (cls || '') + '" onerror="this.onerror=null;this.src=\'/assets/img/fallback.svg\'">';
  }
  function boxBase(d) {
    if (d.roti) return { bn: 'রুটি', en: d.roti + ' atta roti' };
    var grain = /khichuri/i.test(d.name) ? ['খিচুড়ি', 'Khichuri'] : /tehari/i.test(d.name) ? ['তেহারি', 'Tehari rice'] : /polao/i.test(d.name) ? ['পোলাও', 'Polao'] : ['ভাত', 'Steamed rice'];
    return { bn: grain[0], en: grain[1] + ' · ' + d.riceGrams + ' g' };
  }

  /* =================== LANDING =================== */
  function heroToday() {
    var day = S.dayInfo(todayId);
    var lm = S.mainFor(todayId, 'lunch');
    var ls = S.dishesFor(todayId, 'lunch').filter(function (d) { return d.role === 'side'; })[0];
    var dm = S.mainFor(todayId, 'dinner');
    if ($('strip-day')) $('strip-day').textContent = day ? day.label + ' · ' + day.bn : 'Today';
    if ($('hero-today')) {
      $('hero-today').innerHTML = [lm, ls, dm].filter(Boolean).map(function (d) {
        return '<li><a href="/menu?dish=' + encodeURIComponent(d.id) + '" class="strip-item">' +
          '<span class="strip-thumb">' + img(d, 160, '', false) + '</span>' +
          '<span class="min-w-0"><span class="strip-bn bn">' + esc(d.nameBn) + '</span><span class="strip-en">' + esc(d.name) + '</span>' +
          '<span class="strip-meta">' + S.vegDot(d.veg) + '<span>' + esc(S.mealInfo(d.meal).label) + '</span></span></span></a></li>';
      }).join('');
    }
    if (lm) {
      var b = boxBase(lm);
      $('tier-1-bn').textContent = b.bn; $('tier-1-en').textContent = b.en;
      $('tier-2-bn').textContent = lm.nameBn; $('tier-2-en').textContent = lm.name;
    }
    if (ls) { $('tier-3-bn').textContent = ls.nameBn; $('tier-3-en').textContent = ls.name; }
  }

  var lengthView = 'weekly';
  function renderPlans() {
    var seg = $('plan-length'), host = $('plan-cards');
    if (!seg || !host) return;
    seg.innerHTML = [['weekly', 'Weekly'], ['monthly', 'Monthly · 4 weeks']].map(function (o) {
      var on = lengthView === o[0];
      return '<button type="button" role="radio" class="seg-btn' + (on ? ' is-on' : '') + '" aria-checked="' + on + '" tabindex="' + (on ? 0 : -1) + '" data-length-view="' + o[0] + '">' + esc(o[1]) + '</button>';
    }).join('');
    var current = P.plan();
    var exampleDays = 6;
    host.innerHTML = D.plans.filter(function (p) { return p.length === lengthView; }).map(function (raw, i) {
      var p = P.planById(raw.id), sv = P.saving(p);
      var days = p.weeks * exampleDays, meals = days * p.meals.length;
      var sel = current && current.id === p.id;
      var both = p.meals.length === 2;
      return '<article class="plan-card' + (both ? ' is-feature' : '') + (sel ? ' is-selected' : '') + '" data-reveal="' + (i + 1) + '">' +
        '<div class="plan-top"><p class="plan-meals">' + p.meals.map(function (m) { var mi = S.mealInfo(m); return '<span><i data-lucide="' + mi.icon + '" class="h-3.5 w-3.5" aria-hidden="true"></i>' + esc(mi.label) + '</span>'; }).join('') + '</p>' +
          (sel ? '<span class="pill pill-sel"><i data-lucide="check" class="h-3.5 w-3.5" aria-hidden="true"></i>In your plan</span>' : (both ? '<span class="pill">Most chosen</span>' : '')) + '</div>' +
        '<h3 class="plan-name">' + esc(p.name) + '</h3>' +
        '<p class="plan-price"><span class="plan-amt">' + esc(S.money(p.pricePerMeal)) + '</span><span class="plan-unit">per box</span></p>' +
        '<p class="plan-save">' + (sv.amount > 0 ? esc(S.money(sv.amount)) + ' less per box than daily (' + sv.pct + '%)' : 'Daily price') + '</p>' +
        '<p class="plan-example">' + days + ' days × ' + p.meals.length + ' = ' + meals + ' boxes · <strong>' + esc(S.money(meals * p.pricePerMeal)) + '</strong> before delivery</p>' +
        '<ul class="plan-feats">' + p.features.map(function (f) { return '<li><i data-lucide="check" class="h-4 w-4" aria-hidden="true"></i><span>' + esc(f) + '</span></li>'; }).join('') + '</ul>' +
        '<button type="button" class="btn ' + (both ? 'btn-turmeric' : 'btn-primary') + ' w-full justify-center" data-plan-choose="' + esc(p.id) + '">' + (sel ? 'Continue this plan' : 'Choose this plan') + '<i data-lucide="arrow-right" class="h-4 w-4" aria-hidden="true"></i></button>' +
      '</article>';
    }).join('');
    S.reveal(host);
    S.icons();
  }

  function dishCard(d, meal) {
    return '<a href="/menu?dish=' + encodeURIComponent(d.id) + '" class="dish-card' + (d.role === 'main' ? ' is-main' : '') + '">' +
      '<span class="dish-media">' + img(d, d.role === 'main' ? 720 : 480) + '<span class="cooked-tag">Cooked today</span></span>' +
      '<span class="dish-body"><span class="dish-bn bn">' + esc(d.nameBn) + '</span><span class="dish-en">' + esc(d.name) + '</span>' +
      '<span class="dish-meta">' + S.vegDot(d.veg) + S.spiceDots(d.spice) + '<span class="dish-portion"><i data-lucide="utensils" class="h-3.5 w-3.5" aria-hidden="true"></i>' + esc(S.portionText(d)) + '</span></span></span></a>';
  }
  function renderToday() {
    var host = $('today-grid');
    if (!host) return;
    var day = S.dayInfo(todayId);
    if ($('today-day')) $('today-day').textContent = day ? day.label : 'Today';
    host.innerHTML = D.meals.map(function (m) {
      var list = S.dishesFor(todayId, m.id).sort(function (a, b) { return a.role === 'main' ? -1 : b.role === 'main' ? 1 : 0; });
      return '<div class="today-col">' +
        '<p class="today-meal"><i data-lucide="' + m.icon + '" class="h-4 w-4" aria-hidden="true"></i>' + esc(m.label) + ' <span class="bn">' + esc(m.bn) + '</span></p>' +
        '<div class="today-dishes">' + list.map(function (d) { return dishCard(d, m.id); }).join('') + '</div>' +
        '<p class="today-base"><i data-lucide="info" class="h-4 w-4" aria-hidden="true"></i>' + esc(D.boxBase[m.id] || '') + '</p></div>';
    }).join('');
    S.icons();
  }

  function minusHours(hhmm, h) {
    var p = String(hhmm).split(':'), mins = Number(p[0]) * 60 + Number(p[1] || 0) - h * 60, prev = mins < 0;
    mins = ((mins % 1440) + 1440) % 1440;
    return S.pad(Math.floor(mins / 60)) + ':' + S.pad(mins % 60) + (prev ? ' the day before' : '');
  }
  function renderZones() {
    var body = $('zone-rows');
    if (!body) return;
    body.innerHTML = D.zones.map(function (z) {
      var l = (z.slots || []).filter(function (s) { return s.meal === 'lunch'; });
      var d = (z.slots || []).filter(function (s) { return s.meal === 'dinner'; });
      var hrs = P.cutoffHours(z);
      if (!z.active) {
        return '<tr class="is-off"><th scope="row"><span class="zone-name">' + esc(z.name) + '</span><span class="zone-area">' + esc(z.area) + '</span></th>' +
          '<td colspan="4"><span class="pill pill-off">Not delivering yet</span> <span class="text-muted">' + esc(z.note || '') + '</span></td></tr>';
      }
      return '<tr><th scope="row"><span class="zone-name">' + esc(z.name) + '</span><span class="zone-area">' + esc(z.area) + '</span></th>' +
        '<td data-label="Per drop">' + (z.charge ? esc(S.money(z.charge)) : '<span class="pill pill-free">Free</span>') + '</td>' +
        '<td data-label="Lunch">' + l.map(function (s) { return '<span class="slot-tag">' + esc(s.label) + '</span>'; }).join('') + '</td>' +
        '<td data-label="Dinner">' + d.map(function (s) { return '<span class="slot-tag">' + esc(s.label) + '</span>'; }).join('') + '</td>' +
        '<td data-label="Cut-off"><strong>' + hrs + ' h</strong> before the slot<span class="zone-area">Lunch by ' + esc(minusHours(l[0] ? l[0].start : '12:30', hrs)) + ' · dinner by ' + esc(minusHours(d[0] ? d[0].start : '19:30', hrs)) + '</span></td></tr>';
    }).join('');
    var cl = $('closure-list');
    if (cl) {
      var t = S.isoDay(S.today());
      var up = (D.closures || []).filter(function (c) { return c.date >= t; });
      cl.innerHTML = up.length ? up.map(function (c) { return '<li><span class="closure-date">' + esc(S.formatDate(c.date, true)) + '</span><span>' + esc(c.label) + '</span></li>'; }).join('') : '<li><span>No closures scheduled right now.</span></li>';
    }
  }

  function stars(n) {
    var out = '<span class="stars" role="img" aria-label="' + n + ' out of 5 stars">';
    for (var i = 1; i <= 5; i++) out += '<i data-lucide="star" class="h-4 w-4' + (i <= n ? ' is-on' : '') + '" aria-hidden="true"></i>';
    return out + '</span>';
  }
  function renderReviews() {
    var list = $('review-list');
    if (!list) return;
    var rs = D.reviews || [], sum = 0, dist = [0, 0, 0, 0, 0];
    rs.forEach(function (r) { sum += r.rating; dist[r.rating - 1]++; });
    $('rating-avg').textContent = rs.length ? (sum / rs.length).toFixed(1) : '–';
    $('rating-count').textContent = rs.length + ' sample review' + (rs.length === 1 ? '' : 's');
    $('rating-dist').innerHTML = [5, 4, 3, 2, 1].map(function (n) {
      var c = dist[n - 1], pct = rs.length ? Math.round(c / rs.length * 100) : 0;
      return '<div class="dist-row"><span>' + n + ' <i data-lucide="star" class="h-3 w-3" aria-hidden="true"></i></span><span class="dist-bar" role="img" aria-label="' + c + ' of ' + rs.length + ' reviews"><span class="dist-fill dist-w-' + Math.round(pct / 5) * 5 + '"></span></span><span class="dist-n">' + c + '</span></div>';
    }).join('');
    list.innerHTML = rs.map(function (r, i) {
      return '<figure class="review' + (i % 3 === 1 ? ' is-offset' : '') + '" data-reveal="' + ((i % 3) + 1) + '">' + stars(r.rating) +
        '<blockquote>' + esc(r.text) + '</blockquote>' +
        '<figcaption><img src="https://i.pravatar.cc/120?img=' + encodeURIComponent(r.avatar) + '" alt="" width="44" height="44" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback.svg\'"><span><b>' + esc(r.name) + '</b><span class="text-muted">' + esc(r.role) + '</span></span></figcaption></figure>';
    }).join('');
    S.reveal(list);
  }

  function renderFaq() {
    var host = $('faq-list');
    if (!host) return;
    host.innerHTML = (D.faqs || []).map(function (f, i) {
      return '<div class="faq-item"><h3><button type="button" class="faq-q" aria-expanded="false" aria-controls="faq-a-' + i + '" id="faq-q-' + i + '"><span>' + esc(f.q) + '</span><span class="faq-plus" aria-hidden="true"></span></button></h3>' +
        '<div class="faq-a" id="faq-a-' + i + '" role="region" aria-labelledby="faq-q-' + i + '"><div class="faq-a-inner"><p>' + esc(f.a) + '</p></div></div></div>';
    }).join('');
    host.addEventListener('click', function (e) {
      var b = e.target.closest('.faq-q');
      if (!b) return;
      var open = b.getAttribute('aria-expanded') === 'true';
      b.setAttribute('aria-expanded', open ? 'false' : 'true');
      b.closest('.faq-item').classList.toggle('is-open', !open);
    });
  }

  function initLanding() {
    var cur = P.get();
    if (cur.length === 'monthly') lengthView = 'monthly';
    heroToday(); renderPlans(); renderToday(); renderZones(); renderReviews(); renderFaq();
    document.addEventListener('click', function (e) {
      var lv = e.target.closest('[data-length-view]');
      if (lv) { lengthView = lv.getAttribute('data-length-view'); renderPlans(); var on = document.querySelector('[data-length-view="' + lengthView + '"]'); if (on) on.focus(); return; }
      var ch = e.target.closest('[data-plan-choose]');
      if (ch) {
        if (P.setPlan(ch.getAttribute('data-plan-choose'))) { window.location.href = '/plan#step-2'; }
      }
    });
    var seg = $('plan-length');
    if (seg) seg.addEventListener('keydown', function (e) {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].indexOf(e.key) < 0) return;
      e.preventDefault();
      lengthView = lengthView === 'weekly' ? 'monthly' : 'weekly';
      renderPlans();
      var on = document.querySelector('[data-length-view="' + lengthView + '"]'); if (on) on.focus();
    });
    P.onChange(function (s, reason) { if (reason !== 'contact') renderPlans(); });
    S.icons();
  }

  /* =================== MENU =================== */
  var PKEY = (C.storageKeys || {}).portion || 'tf.portion.v1';
  var f = { q: '', day: '', meal: 'all', veg: 'all', portion: 'regular' };

  function segHtml(name, opts, val) {
    return opts.map(function (o) {
      var on = o[0] === val;
      return '<button type="button" role="radio" class="seg-btn' + (on ? ' is-on' : '') + '" aria-checked="' + on + '" tabindex="' + (on ? 0 : -1) + '" data-seg="' + name + '" data-value="' + esc(o[0]) + '">' + esc(o[1]) + '</button>';
    }).join('');
  }
  function renderFilters() {
    $('mf-meal').innerHTML = segHtml('meal', [['all', 'Both'], ['lunch', 'Lunch'], ['dinner', 'Dinner']], f.meal);
    $('mf-veg').innerHTML = segHtml('veg', [['all', 'All'], ['veg', 'Veg'], ['nonveg', 'Non-veg']], f.veg);
    $('mf-portion').innerHTML = segHtml('portion', D.portions.map(function (p) { return [p.id, p.label]; }), f.portion);
  }
  function norm(s) { return String(s || '').toLowerCase(); }
  function matches(d) {
    if (f.day && d.day !== f.day) return false;
    if (f.meal !== 'all' && d.meal !== f.meal) return false;
    if (f.veg === 'veg' && !d.veg) return false;
    if (f.veg === 'nonveg' && d.veg) return false;
    var q = norm(f.q).trim();
    if (q) {
      var day = S.dayInfo(d.day) || {};
      var hay = [d.name, d.nameBn, day.label, day.bn, (d.ingredients || []).join(' ')].map(norm).join(' ');
      if (hay.indexOf(q) < 0) return false;
    }
    return true;
  }
  function active() { return !!(f.q.trim() || f.day || f.meal !== 'all' || f.veg !== 'all'); }

  function renderWeek() {
    var grid = $('week-grid'), por = S.portion(f.portion);
    var total = 0, daysShown = 0;
    var html = D.days.map(function (day, di) {
      var meals = D.meals.filter(function (m) { return f.meal === 'all' || f.meal === m.id; });
      var cols = meals.map(function (m) {
        var list = S.dishesFor(day.id, m.id).filter(matches).sort(function (a, b) { return a.role === 'main' ? -1 : b.role === 'main' ? 1 : 0; });
        total += list.length;
        return { m: m, list: list };
      });
      var count = cols.reduce(function (n, c) { return n + c.list.length; }, 0);
      if (!count) return '';
      daysShown++;
      var isToday = day.id === todayId;
      return '<article class="day-card' + (isToday ? ' is-today' : '') + '" data-reveal="' + ((di % 4) + 1) + '" aria-labelledby="day-' + day.id + '">' +
        '<header class="day-head"><h2 class="day-name" id="day-' + day.id + '">' + esc(day.label) + '</h2><span class="day-bn bn">' + esc(day.bn) + '</span>' + (isToday ? '<span class="pill pill-today">Today</span>' : '') + '</header>' +
        '<div class="day-meals' + (cols.length === 1 ? ' is-single' : '') + '">' + cols.map(function (c) {
          return '<div class="meal-cell"><p class="meal-label"><i data-lucide="' + c.m.icon + '" class="h-3.5 w-3.5" aria-hidden="true"></i>' + esc(c.m.label) + '</p>' +
            (c.list.length ? c.list.map(function (d) {
              return '<button type="button" class="dish-row" data-dish="' + esc(d.id) + '" aria-haspopup="dialog">' +
                '<span class="dish-thumb">' + img(d, 160) + '</span>' +
                '<span class="dish-row-text"><span class="dish-bn bn">' + esc(d.nameBn) + '</span><span class="dish-en">' + esc(d.name) + '</span>' +
                '<span class="dish-meta">' + S.vegDot(d.veg) + S.spiceDots(d.spice) + (d.role === 'main' ? '<span class="main-tag">Main</span>' : '') + '</span>' +
                '<span class="dish-portion">' + esc(S.portionText(d, por)) + '</span></span></button>';
            }).join('') : '<p class="meal-none">Nothing matches here</p>') + '</div>';
        }).join('') + '</div></article>';
    }).join('');
    grid.innerHTML = html;
    $('menu-empty').hidden = total > 0;
    grid.hidden = total === 0;
    $('menu-reset').hidden = !active();
    $('menu-count').textContent = total ? (active() ? total + ' dish' + (total === 1 ? '' : 'es') + ' on ' + daysShown + ' day' + (daysShown === 1 ? '' : 's') : 'All ' + total + ' dishes · 7 days · lunch and dinner') : 'No dishes match';
    S.reveal(grid);
    S.icons();
  }

  var currentDish = null;
  function openDish(id, trigger) {
    var d = S.dish(id);
    if (!d) { S.toast('That dish is not on this week\'s menu.', 'error'); return false; }
    currentDish = d;
    var day = S.dayInfo(d.day), meal = S.mealInfo(d.meal), por = S.portion(f.portion);
    var im = $('dp-img');
    im.setAttribute('src', S.photo(d.image, 900));
    im.setAttribute('alt', d.alt || d.name);
    $('dp-day').textContent = 'Cooked ' + day.label + ' · ' + meal.label;
    var sp = ['No chilli heat', 'Mild', 'Medium', 'Hot'][d.spice] || '';
    $('dp-body').innerHTML =
      '<p class="dish-bn bn">' + esc(d.nameBn) + '</p><h2 class="h-card dish-title" id="dp-title">' + esc(d.name) + '</h2>' +
      '<div class="dish-meta mt-3">' + S.vegDot(d.veg) + '<span class="meta-spice">' + S.spiceDots(d.spice) + esc(sp) + '</span>' + (d.role === 'main' ? '<span class="main-tag">Main · swappable</span>' : '<span class="main-tag main-tag-side">Side</span>') + '</div>' +
      '<div class="dp-block"><h3 class="dp-h">Portion <span class="text-muted">· ' + esc(por.label) + '</span></h3><p class="dp-portion">' + esc(S.portionText(d, por)) + '</p>' +
        (d.role === 'main' ? '<p class="hint">' + esc(D.boxBase[d.meal] || '') + '</p>' : '<p class="hint">Served alongside the ' + esc(meal.label.toLowerCase()) + ' main.</p>') + '</div>' +
      '<div class="dp-block"><h3 class="dp-h">Ingredients</h3><ul class="ing-list">' + (d.ingredients || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="dp-block allergen-box"><h3 class="dp-h"><i data-lucide="triangle-alert" class="h-4 w-4" aria-hidden="true"></i>Allergens</h3>' +
        '<p>' + (d.allergens && d.allergens.length ? 'Contains: <strong>' + esc(d.allergens.join(', ')) + '</strong>.' : 'No common allergens in this recipe.') + ' Our kitchen also handles fish, prawns, milk, egg, wheat, mustard and nuts, so we cannot promise the box is free of traces.</p></div>' +
      '<div class="dp-actions">' +
        (d.role === 'main'
          ? '<button type="button" class="btn btn-primary w-full justify-center" id="dp-repeat"><i data-lucide="repeat" class="h-4 w-4" aria-hidden="true"></i>Repeat this dish in my plan</button><p class="hint">Uses one of your ' + esc(P.maxSwaps()) + ' weekly swaps on another ' + esc(meal.label.toLowerCase()) + ' day.</p>'
          : '<a href="/plan" class="btn btn-ghost w-full justify-center">Comes with the ' + esc(day.label) + ' box · Build a plan</a>') +
      '</div>';
    S.openOverlay('dish-panel', trigger);
    S.icons();
    return true;
  }

  function initMenu() {
    try { var sp = window.localStorage.getItem(PKEY); if (S.portion(sp)) f.portion = sp; else f.portion = P.get().portion; } catch (err) { f.portion = P.get().portion; }
    var qd = S.param('day');
    if (qd && S.dayInfo(qd)) f.day = qd;
    var qm = S.param('meal');
    if (qm === 'lunch' || qm === 'dinner') f.meal = qm;
    $('mf-day').innerHTML = '<option value="">Every day</option>' + D.days.map(function (d) { return '<option value="' + esc(d.id) + '">' + esc(d.label + (d.id === todayId ? ' (today)' : '')) + '</option>'; }).join('');
    $('mf-day').value = f.day;
    $('print-brand').textContent = C.brand.name + ' — weekly menu';
    $('print-contact').textContent = 'WhatsApp ' + C.phone + ' · ' + C.email + ' · ' + C.hours.kitchen;
    renderFilters();
    renderWeek();

    $('mf-q').addEventListener('input', function () { f.q = this.value; renderWeek(); });
    $('mf-day').addEventListener('change', function () { f.day = this.value; renderWeek(); });
    $('menu-filters').addEventListener('submit', function (e) { e.preventDefault(); });
    $('menu-filters').addEventListener('click', function (e) {
      var b = e.target.closest('[data-seg]');
      if (!b) return;
      setSeg(b.getAttribute('data-seg'), b.getAttribute('data-value'));
    });
    $('menu-filters').addEventListener('keydown', function (e) {
      var b = e.target.closest && e.target.closest('[data-seg]');
      if (!b || ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].indexOf(e.key) < 0) return;
      e.preventDefault();
      var group = Array.prototype.slice.call(b.parentNode.querySelectorAll('[data-seg]'));
      var i = group.indexOf(b) + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1);
      var n = group[(i + group.length) % group.length];
      setSeg(n.getAttribute('data-seg'), n.getAttribute('data-value'));
      var again = document.querySelector('[data-seg="' + n.getAttribute('data-seg') + '"][data-value="' + n.getAttribute('data-value') + '"]');
      if (again) again.focus();
    });
    function setSeg(name, val) {
      f[name] = val;
      if (name === 'portion') { try { window.localStorage.setItem(PKEY, val); } catch (err) { /* ignore */ } }
      renderFilters(); renderWeek();
    }
    function reset() {
      f.q = ''; f.day = ''; f.meal = 'all'; f.veg = 'all';
      $('mf-q').value = ''; $('mf-day').value = '';
      renderFilters(); renderWeek();
      S.toast('Showing the whole week', 'info');
    }
    $('menu-reset').addEventListener('click', reset);
    $('menu-empty-reset').addEventListener('click', function () { reset(); $('mf-q').focus(); });
    $('menu-print').addEventListener('click', function () {
      if (active()) { f.q = ''; f.day = ''; f.meal = 'all'; f.veg = 'all'; $('mf-q').value = ''; $('mf-day').value = ''; renderFilters(); renderWeek(); }
      window.setTimeout(function () { try { window.print(); } catch (err) { /* ignore */ } }, 60);
    });
    $('week-grid').addEventListener('click', function (e) {
      var b = e.target.closest('[data-dish]');
      if (b) openDish(b.getAttribute('data-dish'), b);
    });
    $('dish-panel').addEventListener('click', function (e) {
      if (!e.target.closest('#dp-repeat') || !currentDish) return;
      var r = P.repeat(currentDish.id);
      if (!r.ok) { S.toast(r.message, 'error'); return; }
      S.toast(r.message + ' Opening your plan…', 'success');
      window.setTimeout(function () { window.location.href = '/plan#step-2'; }, 700);
    });
    var qdish = S.param('dish');
    if (qdish) openDish(qdish, null);
  }

  if (page === 'index') initLanding();
  else if (page === 'menu') initMenu();
})();
