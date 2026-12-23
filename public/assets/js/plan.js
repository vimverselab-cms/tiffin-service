/* ============================================================
   THALIBARI TIFFIN — plan builder (/plan)
   Step 1 plan length, meals, start, spice, portion.
   Step 2 days, dish swaps (limited), add-ons.
   Step 3 zone, slots, contact, consent.
   Live summary (desktop aside, mobile sticky bar + sheet),
   validation, review dialog, WhatsApp hand-off, success
   screen, saved plans (this browser only).
   ============================================================ */
(function () {
  'use strict';
  var S = window.Site, P = window.Planner;
  if (!S || !P) return;
  var C = S.cfg, D = S.data, esc = S.esc;
  var $ = function (id) { return document.getElementById(id); };
  var form = $('plan-form');
  if (!form) return;
  var KEYS = C.storageKeys || {};
  var SAVED_KEY = KEYS.saved || 'tf.saved.v1';
  var LAST_KEY = KEYS.lastOrder || 'tf.last.v1';
  var showErrors = false;
  var pending = null;
  var lastSent = null;

  /* ---------- helpers ---------- */
  function keepFocus(fn) {
    var a = document.activeElement, key = a && a.getAttribute && a.getAttribute('data-fkey');
    fn();
    if (key) { var n = document.querySelector('[data-fkey="' + key + '"]'); if (n) { try { n.focus({ preventScroll: true }); } catch (err) { n.focus(); } } }
  }
  function priceRange(length, meals) {
    var p = P.planFor(length, meals.length ? meals : ['lunch']);
    return p ? p.pricePerMeal : 0;
  }

  /* ---------- step 1 ---------- */
  function renderLength(st) {
    var opts = [
      { id: 'trial', name: (C.delivery.trialDays || 2) + '-day trial', sub: 'Daily price, no commitment', icon: 'sparkles' },
      { id: 'weekly', name: 'Weekly', sub: '1 week of your days', icon: 'calendar-range' },
      { id: 'monthly', name: 'Monthly', sub: '4 weeks · best price', icon: 'calendar-check-2' }
    ];
    $('length-options').innerHTML = opts.map(function (o) {
      var on = st.length === o.id;
      return '<button type="button" role="radio" class="opt-card' + (on ? ' is-on' : '') + '" aria-checked="' + on + '" data-length="' + o.id + '" data-fkey="len-' + o.id + '" tabindex="' + (on ? 0 : -1) + '">' +
        '<span class="opt-ico"><i data-lucide="' + o.icon + '" class="h-4 w-4" aria-hidden="true"></i></span><span class="opt-name">' + esc(o.name) + '</span>' +
        '<span class="opt-sub">' + esc(o.sub) + '</span><span class="opt-price">' + esc(S.money(priceRange(o.id, st.meals))) + ' <small>per box</small></span></button>';
    }).join('');
  }
  function renderMeals(st) {
    $('meal-options').innerHTML = D.meals.map(function (m) {
      var on = st.meals.indexOf(m.id) > -1;
      var p = P.planFor(st.length, [m.id]);
      return '<label class="opt-card opt-check' + (on ? ' is-on' : '') + '"><input type="checkbox" class="sr-only" data-meal="' + m.id + '" data-fkey="meal-' + m.id + '"' + (on ? ' checked' : '') + '>' +
        '<span class="opt-ico"><i data-lucide="' + m.icon + '" class="h-4 w-4" aria-hidden="true"></i></span><span class="opt-name">' + esc(m.label) + ' <span class="bn">' + esc(m.bn) + '</span></span>' +
        '<span class="opt-sub">' + esc(m.id === 'lunch' ? 'Delivered 12:30–14:30' : 'Delivered 19:30–21:30') + '</span>' +
        '<span class="opt-price">' + esc(S.money(p ? p.pricePerMeal : 0)) + ' <small>per box' + (st.meals.length === 2 && st.length !== 'trial' ? ' (both-meal rate)' : '') + '</small></span>' +
        '<span class="opt-tick" aria-hidden="true"><i data-lucide="check" class="h-3.5 w-3.5"></i></span></label>';
    }).join('');
  }
  function renderStart(st) {
    var el = $('f-start'), min = P.earliestStart(), max = P.latestStart();
    el.min = min; el.max = max;
    if (el.value !== st.start) el.value = st.start;
    var z = S.zone(st.zone);
    $('start-hint').textContent = 'Earliest start: ' + S.formatDate(min, false) + '. Orders close ' + P.cutoffHours(z) + ' h before your slot' + (z ? ' in ' + z.name : '') + '.';
  }
  function renderSpice(st) {
    $('spice-options').innerHTML = D.spiceLevels.map(function (s) {
      var on = st.spice === s.id;
      return '<button type="button" role="radio" class="seg-btn' + (on ? ' is-on' : '') + '" aria-checked="' + on + '" tabindex="' + (on ? 0 : -1) + '" data-spice="' + s.id + '" data-fkey="spice-' + s.id + '">' + esc(s.label) + ' <span class="bn">' + esc(s.bn) + '</span></button>';
    }).join('');
  }
  function renderPortion(st) {
    $('portion-options').innerHTML = D.portions.map(function (p) {
      var on = st.portion === p.id;
      return '<button type="button" role="radio" class="opt-card' + (on ? ' is-on' : '') + '" aria-checked="' + on + '" tabindex="' + (on ? 0 : -1) + '" data-portion="' + p.id + '" data-fkey="por-' + p.id + '">' +
        '<span class="opt-name">' + esc(p.label) + '</span><span class="opt-sub">' + esc(p.note) + '</span>' +
        '<span class="opt-price">' + (p.price ? '+' + esc(S.money(p.price)) + ' <small>per box</small>' : '<small>Included</small>') + '</span></button>';
    }).join('');
  }

  /* ---------- step 2 ---------- */
  function renderDays(st) {
    $('day-chips').innerHTML = D.days.map(function (d) {
      var on = st.days.indexOf(d.id) > -1;
      return '<button type="button" class="day-chip' + (on ? ' is-on' : '') + '" aria-pressed="' + on + '" data-day="' + d.id + '" data-fkey="day-' + d.id + '"><span class="day-chip-short">' + esc(d.short) + '</span><span class="day-chip-bn bn">' + esc(d.bn) + '</span></button>';
    }).join('');
    var p = P.plan(), n = st.days.length;
    var hint;
    if (!n) hint = 'Pick the days you want boxes.';
    else if (st.length === 'trial') hint = 'Trial: your first ' + (C.delivery.trialDays || 2) + ' delivery days from the start date.';
    else hint = n + ' day' + (n > 1 ? 's' : '') + ' a week' + (p ? ' × ' + p.weeks + ' week' + (p.weeks > 1 ? 's' : '') + ' = ' + (n * p.weeks) + ' delivery days' : '') + '. Kitchen closures are skipped and not billed.';
    $('days-hint').textContent = hint;
  }
  function mainsFor(meal) { return D.dishes.filter(function (d) { return d.role === 'main' && d.meal === meal; }); }
  function renderSchedule(st) {
    var host = $('schedule');
    var used = P.swapsUsed(), max = P.maxSwaps();
    $('swap-count').textContent = used + ' of ' + max + ' swaps used';
    $('swap-count').classList.toggle('is-full', used >= max);
    if (!st.days.length || !st.meals.length) {
      host.innerHTML = '<div class="sched-empty"><i data-lucide="calendar-plus" class="h-5 w-5" aria-hidden="true"></i><p>' + esc(!st.meals.length ? 'Choose lunch, dinner or both in step 1.' : 'Pick at least one delivery day above.') + '</p></div>';
      return;
    }
    host.innerHTML = D.days.filter(function (d) { return st.days.indexOf(d.id) > -1; }).map(function (d) {
      return '<div class="sched-day"><p class="sched-name"><b>' + esc(d.short) + '</b><span class="bn">' + esc(d.bn) + '</span></p><div class="sched-meals">' +
        st.meals.map(function (m) {
          var key = d.id + '-' + m, base = S.mainFor(d.id, m), cur = P.dishOn(d.id, m), swapped = !!st.swaps[key];
          var sides = S.dishesFor(d.id, m).filter(function (x) { return x.role === 'side'; });
          var lock = !swapped && used >= max;
          var opts = '<option value="">Kitchen\'s pick: ' + esc(base ? base.name : '—') + '</option>' + mainsFor(m).filter(function (x) { return !base || x.id !== base.id; }).map(function (x) {
            return '<option value="' + esc(x.id) + '"' + (cur && cur.id === x.id && swapped ? ' selected' : '') + '>Swap to ' + esc(x.name) + ' (' + esc(S.dayInfo(x.day).short) + ')</option>';
          }).join('');
          return '<div class="sched-meal' + (swapped ? ' is-swapped' : '') + '"><span class="sched-meal-label"><i data-lucide="' + S.mealInfo(m).icon + '" class="h-3.5 w-3.5" aria-hidden="true"></i>' + esc(S.mealInfo(m).label) + '</span>' +
            '<span class="sched-dish"><span class="bn">' + esc(cur ? cur.nameBn : '') + '</span> ' + esc(cur ? cur.name : '') + (swapped ? ' <span class="pill pill-sel">Swapped</span>' : '') + '</span>' +
            (sides.length ? '<span class="sched-side">+ ' + esc(sides.map(function (x) { return x.name; }).join(', ')) + '</span>' : '') +
            '<label class="sr-only" for="sw-' + key + '">Swap ' + esc(d.label + ' ' + m) + '</label>' +
            '<div class="select-wrap select-sm"><select class="input" id="sw-' + key + '" data-swap="' + key + '" data-fkey="sw-' + key + '"' + (lock ? ' disabled' : '') + '>' + opts + '</select><i data-lucide="chevron-down" class="chev h-4 w-4" aria-hidden="true"></i></div>' +
            (lock ? '<span class="sched-lock">All swaps used</span>' : '') + '</div>';
        }).join('') + '</div></div>';
    }).join('');
  }
  function renderAddons(st) {
    $('addons').innerHTML = D.addons.map(function (a) {
      var q = st.addons[a.id] || 0;
      return '<div class="addon' + (q ? ' is-on' : '') + '"><span class="addon-ico"><i data-lucide="' + esc(a.icon) + '" class="h-4 w-4" aria-hidden="true"></i></span>' +
        '<span class="addon-text"><b>' + esc(a.name) + '</b> <span class="bn">' + esc(a.nameBn) + '</span><span class="addon-note">' + esc(a.note) + ' · ' + esc(S.money(a.price)) + ' per ' + esc(a.unit === 'meal' ? 'box' : a.unit) + '</span></span>' +
        '<span class="stepper"><button type="button" class="step-btn" data-addon="' + a.id + '" data-step="-1" data-fkey="ad-' + a.id + '-m" aria-label="Fewer ' + esc(a.name) + '"' + (q ? '' : ' disabled') + '><i data-lucide="minus" class="h-4 w-4" aria-hidden="true"></i></button>' +
        '<output class="step-val" aria-live="polite" aria-label="' + esc(a.name) + ' quantity">' + q + '</output>' +
        '<button type="button" class="step-btn" data-addon="' + a.id + '" data-step="1" data-fkey="ad-' + a.id + '-p" aria-label="More ' + esc(a.name) + '"' + (q >= a.max ? ' disabled' : '') + '><i data-lucide="plus" class="h-4 w-4" aria-hidden="true"></i></button></span></div>';
    }).join('');
  }

  /* ---------- step 3 ---------- */
  function renderZone(st) {
    var sel = $('f-zone');
    sel.innerHTML = '<option value="">Choose your area</option>' + D.zones.map(function (z) {
      return '<option value="' + esc(z.id) + '">' + esc(z.name + (z.active ? ' · ' + (z.charge ? S.money(z.charge) + ' per drop' : 'free delivery') : ' · not delivering yet')) + '</option>';
    }).join('');
    sel.value = st.zone;
    var z = S.zone(st.zone);
    $('zone-hint').textContent = !z ? 'Delivery is charged per drop; lunch and dinner are separate drops.' : (z.active ? z.area + ' · changes close ' + P.cutoffHours(z) + ' h before your slot.' : (z.note || 'Not delivering yet.'));
  }
  function renderSlots(st) {
    var z = S.zone(st.zone);
    ['lunch', 'dinner'].forEach(function (m) {
      var field = $('slot-' + m + '-field'), host = $('slot-' + m);
      field.hidden = st.meals.indexOf(m) < 0;
      if (!z || !z.active) { host.innerHTML = '<p class="hint">' + esc(!z ? 'Choose a zone to see its slots.' : 'No slots in this zone yet.') + '</p>'; return; }
      var list = (z.slots || []).filter(function (s) { return s.meal === m; });
      host.innerHTML = list.map(function (s) {
        var on = st.slots[m] === s.id;
        return '<button type="button" role="radio" class="slot-btn' + (on ? ' is-on' : '') + '" aria-checked="' + on + '" tabindex="' + (on || (!st.slots[m] && s === list[0]) ? 0 : -1) + '" data-slot="' + m + '" data-value="' + esc(s.id) + '" data-fkey="slot-' + m + '-' + s.id + '"><i data-lucide="clock" class="h-4 w-4" aria-hidden="true"></i>' + esc(s.label) + '</button>';
      }).join('');
    });
  }

  /* ---------- summary ---------- */
  function summaryHtml(t, st) {
    if (!t.ok) {
      return '<div class="sum-empty"><span class="sum-empty-ico"><i data-lucide="utensils-crossed" class="h-6 w-6" aria-hidden="true"></i></span><p>' + esc(t.reason) + '</p></div>';
    }
    var p = t.plan, rows = [];
    rows.push(['Boxes', t.days + ' days × ' + t.mealsPerDay + ' = ' + t.meals + ' boxes', '']);
    rows.push(['Food', t.meals + ' × ' + S.money(t.perMeal) + (p.trial && t.mealsPerDay === 2 ? ' (avg.)' : ''), S.money(t.food)]);
    if (t.portionTotal) rows.push([S.portion(st.portion).label + ' portion', t.meals + ' × ' + S.money(t.portionExtra), S.money(t.portionTotal)]);
    t.addonLines.forEach(function (a) { rows.push([a.name + (a.qty > 1 ? ' ×' + a.qty : ''), a.mult + ' ' + (a.unit === 'meal' ? 'boxes' : a.unit + 's') + ' × ' + S.money(a.price * a.qty), S.money(a.amount)]); });
    rows.push(['Delivery', t.zone ? (t.zone.charge ? t.days * t.mealsPerDay + ' drops × ' + S.money(t.zone.charge) : t.zone.name + ' · free') : 'Choose a zone', t.zone ? S.money(t.delivery) : '—']);
    var sched = t.schedule, dates = sched.dates;
    var list = dates.slice(0, 14).map(function (iso) {
      var wd = S.weekdayId(S.parseDay(iso));
      var dishes = st.meals.map(function (m) { var d = P.dishOn(wd, m); return d ? d.name : ''; }).filter(Boolean).join(' · ');
      return '<li><span class="sd-date">' + esc(S.formatDate(iso, false)) + '</span><span class="sd-dish">' + esc(dishes) + '</span><span class="sd-amt">' + esc(S.money(t.perDay)) + '</span></li>';
    }).join('');
    return '<dl class="sum-lines">' + rows.map(function (r) { return '<div class="sum-line"><dt>' + esc(r[0]) + '<span>' + esc(r[1]) + '</span></dt><dd>' + esc(r[2]) + '</dd></div>'; }).join('') + '</dl>' +
      '<div class="sum-total"><span>Total</span><strong class="flip-num" data-total>' + esc(S.money(t.total)) + '</strong></div>' +
      '<p class="sum-perday">About <b>' + esc(S.money(t.perDay)) + '</b> per delivery day' + (t.saving ? ' · you save ' + esc(S.money(t.saving)) + ' vs daily boxes' : '') + '</p>' +
      '<details class="sum-sched"><summary>Per-day breakdown (' + dates.length + ' days)</summary><ol class="sched-dates">' + list + '</ol>' +
        (dates.length > 14 ? '<p class="hint">+ ' + (dates.length - 14) + ' more days on the same pattern.</p>' : '') +
        (sched.skipped.length ? '<p class="hint">Kitchen closed, not billed: ' + esc(sched.skipped.map(function (s) { return S.formatDate(s.date, false) + ' (' + s.label + ')'; }).join(', ')) + '</p>' : '') + '</details>' +
      '<p class="hint mt-3">Estimate for your request. The kitchen confirms the final amount on WhatsApp; no payment is taken here.</p>';
  }
  var lastTotal = '';
  function renderSummary(st) {
    var t = P.total();
    $('sum-title').textContent = t.ok ? t.plan.name : 'No plan yet';
    $('sum-body').innerHTML = summaryHtml(t, st);
    $('sheet-body').innerHTML = summaryHtml(t, st);
    $('bar-label').textContent = t.ok ? t.plan.name + ' · ' + t.meals + ' boxes' : 'Your plan';
    var txt = t.ok ? S.money(t.total) : '—';
    S.flip($('bar-total'), txt);
    if (txt !== lastTotal && lastTotal && !S.reduced()) {
      document.querySelectorAll('[data-total]').forEach(function (el) { el.classList.add('flip'); });
    }
    lastTotal = txt;
  }

  /* ---------- errors ---------- */
  var LABELS = { meals: 'Meals', days: 'Delivery days', start: 'Start date', zone: 'Delivery zone', 'slot-lunch': 'Lunch slot', 'slot-dinner': 'Dinner slot', name: 'Name', phone: 'Mobile number', address: 'Address', consent: 'Confirmation' };
  function setErr(name, msg) {
    var f = form.querySelector('[data-field="' + name + '"]');
    if (!f) return;
    f.classList.toggle('is-invalid', !!msg);
    var p = f.querySelector('.field-error');
    if (p) p.innerHTML = msg ? '<i data-lucide="circle-alert" class="h-3.5 w-3.5" aria-hidden="true"></i>' + esc(msg) : '';
    f.querySelectorAll('input, select, textarea').forEach(function (el) { if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid'); });
  }
  function renderErrors(v, focusBox) {
    Object.keys(LABELS).forEach(function (k) { setErr(k, showErrors ? v.errors[k] : ''); });
    var box = $('form-errors');
    if (showErrors && !v.ok) {
      $('form-error-list').innerHTML = v.order.map(function (k) { return '<li><a href="#" data-jump="' + k + '">' + esc(LABELS[k]) + ': ' + esc(v.errors[k]) + '</a></li>'; }).join('');
      box.hidden = false;
      if (focusBox) {
        if (box.scrollIntoView) box.scrollIntoView({ behavior: S.reduced() ? 'auto' : 'smooth', block: 'start' });
        try { box.focus({ preventScroll: true }); } catch (err) { box.focus(); }
      }
    } else box.hidden = true;
  }

  /* ---------- render cycle ---------- */
  function renderAll() {
    var st = P.get();
    keepFocus(function () {
      renderLength(st); renderMeals(st); renderStart(st); renderSpice(st); renderPortion(st);
      renderDays(st); renderSchedule(st); renderAddons(st); renderZone(st); renderSlots(st);
    });
    renderSummary(st);
    if (showErrors) renderErrors(P.validate(), false);
    S.icons();
  }
  function fillContact() {
    var st = P.get();
    $('f-name').value = st.name; $('f-phone').value = st.phone; $('f-address').value = st.address; $('f-note').value = st.note;
    $('f-consent').checked = !!st.consent;
  }

  /* ---------- events ---------- */
  form.addEventListener('click', function (e) {
    var t = e.target.closest('button');
    if (!t || t.disabled) return;
    if (t.hasAttribute('data-length')) { P.setLength(t.getAttribute('data-length')); return; }
    if (t.hasAttribute('data-spice')) { P.setSpice(t.getAttribute('data-spice')); return; }
    if (t.hasAttribute('data-portion')) { P.setPortion(t.getAttribute('data-portion')); return; }
    if (t.hasAttribute('data-day')) { var d = t.getAttribute('data-day'); P.setDay(d, P.get().days.indexOf(d) < 0); return; }
    if (t.hasAttribute('data-slot')) { P.setSlot(t.getAttribute('data-slot'), t.getAttribute('data-value')); return; }
    if (t.hasAttribute('data-addon')) {
      var id = t.getAttribute('data-addon');
      P.setAddon(id, (P.get().addons[id] || 0) + Number(t.getAttribute('data-step')));
    }
  });
  /* Arrow keys move between radios in a radiogroup made of buttons */
  form.addEventListener('keydown', function (e) {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].indexOf(e.key) < 0) return;
    var b = e.target.closest && e.target.closest('[role="radio"]');
    if (!b) return;
    e.preventDefault();
    var group = Array.prototype.slice.call(b.parentNode.querySelectorAll('[role="radio"]'));
    var i = group.indexOf(b) + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1);
    var n = group[(i + group.length) % group.length], k = n.getAttribute('data-fkey');
    n.click();
    var again = k && document.querySelector('[data-fkey="' + k + '"]');
    if (again) again.focus();
  });
  form.addEventListener('change', function (e) {
    var t = e.target;
    if (t.hasAttribute('data-meal')) { P.toggleMeal(t.getAttribute('data-meal'), t.checked); return; }
    if (t.hasAttribute('data-swap')) {
      var p = t.getAttribute('data-swap').split('-');
      var r = P.setSwap(p[0], p[1], t.value);
      if (!r.ok) { S.toast(r.message, 'error'); renderAll(); }
      else if (t.value) S.toast('Swap saved for ' + S.dayInfo(p[0]).label + ' ' + p[1] + '.', 'success');
      return;
    }
    if (t.id === 'f-zone') { P.setZone(t.value); return; }
    if (t.id === 'f-start') { P.setStart(t.value); return; }
    if (t.id === 'f-consent') { P.setContact({ consent: t.checked }); return; }
  });
  form.addEventListener('input', function (e) {
    var t = e.target;
    var map = { 'f-name': 'name', 'f-phone': 'phone', 'f-address': 'address', 'f-note': 'note' };
    if (map[t.id]) { var patch = {}; patch[map[t.id]] = t.value; P.setContact(patch); }
    if (t.id === 'f-start' && S.parseDay(t.value)) P.setStart(t.value);
  });
  $('form-errors').addEventListener('click', function (e) {
    var a = e.target.closest('[data-jump]');
    if (!a) return;
    e.preventDefault();
    var f = form.querySelector('[data-field="' + a.getAttribute('data-jump') + '"]');
    if (!f) return;
    var el = f.querySelector('input:not(.sr-only), select, textarea, button, input');
    if (f.scrollIntoView) f.scrollIntoView({ behavior: S.reduced() ? 'auto' : 'smooth', block: 'center' });
    if (el) { try { el.focus({ preventScroll: true }); } catch (err) { el.focus(); } }
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    P.setContact({ name: $('f-name').value, phone: $('f-phone').value, address: $('f-address').value, note: $('f-note').value, consent: $('f-consent').checked });
    showErrors = true;
    var v = P.validate();
    renderErrors(v, true);
    S.icons();
    if (!v.ok) { S.toast('Please fix ' + v.order.length + ' item' + (v.order.length > 1 ? 's' : '') + ' before sending.', 'error'); return; }
    var reference = S.ref(), t = P.total(), msg = P.message(reference, t);
    pending = { ref: reference, msg: msg, url: S.waUrl(msg), total: t };
    $('review-msg').textContent = msg;
    S.openOverlay('review-modal', form.querySelector('[type="submit"]'));
  });

  $('review-go').addEventListener('click', function () {
    if (!pending) return;
    window.open(pending.url, '_blank', 'noopener');
    var t = pending.total;
    lastSent = { ref: pending.ref, msg: pending.msg, url: pending.url, state: P.get(), label: t.plan.name + ' · ' + t.meals + ' boxes', total: t.total };
    S.write(LAST_KEY, { ref: pending.ref, at: new Date().toISOString(), summary: lastSent.label, total: t.total });
    S.closeOverlay('review-modal');
    showDone(t);
    pending = null;
  });

  function showDone(t) {
    $('plan-layout').hidden = true;
    $('sticky-bar').hidden = true;
    document.body.classList.remove('has-sticky');
    $('done').hidden = false;
    $('done-ref').textContent = lastSent.ref;
    $('done-wa').setAttribute('href', lastSent.url);
    $('done-msg').textContent = lastSent.msg;
    var st = lastSent.state, z = S.zone(st.zone);
    var rows = [
      ['Plan', t.plan.name],
      ['Boxes', t.days + ' days × ' + t.mealsPerDay + ' = ' + t.meals],
      ['Starts', S.formatDate(t.schedule.dates[0] || st.start, true)],
      ['Delivery', z ? z.name : ''],
      ['Total', S.money(t.total)]
    ];
    $('done-summary').innerHTML = '<dl class="done-dl">' + rows.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>';
    $('done-save-label').textContent = 'Save this plan';
    $('done-save').disabled = false;
    window.scrollTo({ top: 0, behavior: S.reduced() ? 'auto' : 'smooth' });
    try { $('done-title').focus({ preventScroll: true }); } catch (err) { $('done-title').focus(); }
    renderLast();
    S.icons();
  }
  $('done-edit').addEventListener('click', function () {
    $('done').hidden = true; $('plan-layout').hidden = false; $('sticky-bar').hidden = false;
    document.body.classList.add('has-sticky');
    $('f-name').focus();
  });
  $('done-save').addEventListener('click', function () {
    if (!lastSent) return;
    var list = savedList().filter(function (x) { return x.ref !== lastSent.ref; });
    list.unshift({ ref: lastSent.ref, at: new Date().toISOString(), label: lastSent.label, total: lastSent.total, state: lastSent.state });
    if (!S.write(SAVED_KEY, list.slice(0, 5))) { S.toast('Could not save: storage is full or blocked in this browser.', 'error'); return; }
    $('done-save-label').textContent = 'Saved on this device';
    $('done-save').disabled = true;
    renderSaved();
    S.toast('Plan saved. Restore it any time from this page.', 'success');
  });

  /* ---------- saved + last ---------- */
  function savedList() {
    var l = S.read(SAVED_KEY, []);
    return Array.isArray(l) ? l.filter(function (x) { return x && typeof x.ref === 'string' && x.state && typeof x.state === 'object'; }).slice(0, 5) : [];
  }
  function renderSaved() {
    var list = savedList();
    $('saved-card').hidden = !list.length;
    $('saved-list').innerHTML = list.map(function (x) {
      return '<li class="saved-item"><span class="min-w-0"><b>' + esc(x.label) + '</b><span class="saved-meta">' + esc(x.ref) + ' · ' + esc(S.money(x.total)) + '</span></span>' +
        '<span class="flex gap-1"><button type="button" class="btn btn-ghost btn-xs" data-restore="' + esc(x.ref) + '">Restore</button>' +
        '<button type="button" class="icon-btn icon-btn-sm" data-unsave="' + esc(x.ref) + '" aria-label="Delete saved plan ' + esc(x.ref) + '"><i data-lucide="trash-2" class="h-4 w-4" aria-hidden="true"></i></button></span></li>';
    }).join('');
    S.icons();
  }
  $('saved-list').addEventListener('click', function (e) {
    var r = e.target.closest('[data-restore]'), u = e.target.closest('[data-unsave]');
    if (r) {
      var item = savedList().filter(function (x) { return x.ref === r.getAttribute('data-restore'); })[0];
      if (!item) return;
      P.restore(item.state);
      if (!P.get().start || P.get().start < P.earliestStart()) P.setStart(P.earliestStart());
      fillContact();
      showErrors = false; renderErrors(P.validate(), false);
      S.toast('Plan ' + item.ref + ' restored. Check the start date and tick the confirmation again.', 'success');
      $('step-1').scrollIntoView && $('step-1').scrollIntoView({ behavior: S.reduced() ? 'auto' : 'smooth' });
    }
    if (u) {
      S.write(SAVED_KEY, savedList().filter(function (x) { return x.ref !== u.getAttribute('data-unsave'); }));
      renderSaved();
      S.toast('Saved plan deleted.', 'info');
    }
  });
  function renderLast() {
    var l = S.read(LAST_KEY, null);
    if (!l || typeof l.ref !== 'string') { $('last-bar').hidden = true; return; }
    var d = new Date(l.at);
    $('last-text').textContent = 'Last request from this device: ' + l.ref + ' · ' + (l.summary || '') + (isNaN(d.getTime()) ? '' : ' · ' + S.formatDate(d, false));
    $('last-bar').hidden = false;
  }
  $('plan-reset').addEventListener('click', function () {
    P.reset();
    P.setStart(P.earliestStart());
    fillContact();
    showErrors = false; renderErrors(P.validate(), false);
    S.toast('Plan cleared. Start again from step 1.', 'info');
    $('step-1').scrollIntoView && $('step-1').scrollIntoView({ behavior: S.reduced() ? 'auto' : 'smooth' });
  });

  /* ---------- boot ---------- */
  var qp = S.param('plan');
  if (qp) { if (!P.setPlan(qp)) S.toast('That plan is not available. Showing your current plan.', 'error'); }
  var st0 = P.get();
  if (!st0.start || st0.start < P.earliestStart()) P.setStart(P.earliestStart());
  document.body.classList.add('has-sticky');
  P.onChange(function (s, reason) { if (reason === 'contact') { renderSummary(P.get()); if (showErrors) renderErrors(P.validate(), false); S.icons(); } else renderAll(); });
  fillContact();
  renderAll();
  renderSaved();
  renderLast();
})();
