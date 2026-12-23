# AGENT PROMPT: Home Tiffin Service with Weekly Meal Plan Builder

## Step 0: Work inside this folder
This `AGENT_PROMPT.md` is already inside the project folder `tiffin-service/`. Write every file **inside this same folder**. Do not create another project folder.

```
tiffin-service/
├── AGENT_PROMPT.md     # this file (leave it)
├── README.md           # how to customise this theme (brand, colours, plans, WhatsApp)
├── index.html          # landing (hero, today's menu, plans, kitchen story, reviews, footer)
├── menu.html           # weekly menu grid with day/meal filters and portion preview
├── plan.html           # plan builder → meals, days, add-ons, delivery slot → WhatsApp
├── policy.html         # privacy, terms, refund and delivery policy (tabs)
└── assets/
    ├── CREDITS.md      # source + licence of every online image/video used
    ├── css/style.css   # design tokens (CSS variables), motion, animations
    ├── img/            # fallback SVGs, logo, favicon
    └── js/
        ├── config.js   # brand, WhatsApp number, delivery zones, storage keys (EDIT HERE ONLY)
        ├── data.js     # dishes, weekly rotation, plans, add-ons, reviews, FAQs
        ├── planner.js  # plan builder logic (price, portion, schedule) — shared module
        ├── app.js      # landing + menu page UI
        └── plan.js     # plan page: builder, validation, WhatsApp message
```

## Goal
A warm **home tiffin (daily meal) service** for students, bachelors and small offices in Bangladesh. Visitors browse a rotating weekly menu, build a weekly or monthly plan (lunch only, dinner only, or both), pick a delivery zone and time slot, set spice/portion preferences, and send the final plan on WhatsApp. The kitchen cooks a fixed number of portions per day; there is no live order tracking, no online payment and no medical or dietary guarantee beyond clearly stated ingredients.

## Quality bar: this is a premium, sellable theme
This site is sold as a **commercial website theme**, so it must look and feel like a top template on a premium marketplace, not a quick demo.
- **Own visual identity.** Follow the design direction below exactly. It must not look like a generic Tailwind starter (no default blue, no everything-centred layouts, no same-size card grids everywhere). Use asymmetric layouts, overlapping elements, bold type moments and generous whitespace.
- **Design tokens in one place.** Put colours, fonts, radius and shadows in `tailwind.config` (inline `<script>` before the Tailwind CDN loads its config) **and** as CSS variables in `style.css`, so a buyer can rebrand the whole theme by changing a few values.
- **Typography.** Maximum two font families. Fluid sizes with `clamp()`. Tight letter-spacing on large headings, comfortable line-height (1.6–1.7) on body text, max ~70 characters per line.
- **Spacing and depth.** 8px spacing rhythm, consistent radius, layered soft shadows, subtle borders. Sections breathe (96–128px vertical padding on desktop).
- **States.** Every interactive element has hover, `focus-visible`, active and disabled states. Design empty, error, loading and success states too.
- **Micro-interactions.** Steam-like soft motion on hero food photos, staggered day-card reveals, button press feedback, image fade-in, smooth drawer and accordion, animated toasts, a soft number flip when the plan total changes. Animate only `transform` and `opacity`, 150–600ms, custom easing (`cubic-bezier(.22,1,.36,1)`).
- **Mobile first.** Full-screen mobile menu with staggered links, sticky bottom summary bar on the plan page, 44px minimum tap targets, no horizontal scroll at 360px.
- **Real content.** No lorem ipsum. Real Bangladeshi dishes with their Bangla names (শাক ভাজি, মাছ, ডাল, ভাত, রুটি), realistic prices (৳) with Bangladeshi grouping (`৳1,25,000`), Dhaka zones and honest portion sizes.
- **Consistency.** Header, footer, drawer, WhatsApp bubble and toasts look and behave identically on every page.
- **SEO and sharing.** Unique `<title>` and meta description per page, Open Graph tags, favicon (SVG), and JSON-LD (`FoodEstablishment` + `Menu`) structured data.
- **Accessibility.** WCAG AA contrast, semantic landmarks, `alt` text, `aria-label` on icon buttons, keyboard navigation, focus trap in drawer/summary sheet, `Esc` closes overlays, respect `prefers-reduced-motion`.
- **Performance.** No heavy libraries. Lazy-load images, set `width`/`height` to avoid layout shift, size CDN images through URL parameters.

## Dual theme: light and dark (required)
Every page ships with **both a light and a dark theme** of equal quality. Neither may look like an afterthought.
- The palette in the design direction defines this theme's **default** mood. Design the other theme as a true counterpart with the same identity (same accent hues, tuned for contrast). It must not be a simple colour inversion.
- Tailwind `darkMode: 'class'` on `<html>`. All colours come from CSS variables (`--bg`, `--surface`, `--surface-2`, `--text`, `--muted`, `--border`, `--primary`, `--accent`, `--shadow` …) defined for `:root` and `.dark`, and mapped into `tailwind.config` colours, so components never hardcode a theme colour.
- **Theme toggle** in the navbar and mobile menu (sun/moon icon with a smooth rotate/morph animation). First visit follows `prefers-color-scheme`; the choice is saved in `localStorage` (`<prefix>.theme.v1`) and shared by all pages.
- **No flash:** a tiny inline script in `<head>` (before CSS paints) applies the saved/system theme class. Theme changes cross-fade colours in ~250ms (respect reduced motion).
- Check both themes for: AA contrast, food photos and overlays (food can look muddy on dark — tune the image overlay), glass panels, shadows, borders, spice/veg tags, form fields, focus rings, drawer and bottom sheet, toasts, WhatsApp bubble, footer and the logo.

## Tech rules (strict)
- Pure HTML, CSS, vanilla JavaScript. No frameworks, no build tools.
- Tailwind CSS via CDN: `https://cdn.tailwindcss.com` (configure theme tokens with `tailwind.config`).
- Lucide icons via CDN, pinned: `https://unpkg.com/lucide@0.460.0/dist/umd/lucide.min.js`. Call `lucide.createIcons()` after every dynamic render.
- Google Fonts: "Fraunces" or "Playfair Display" for headings, "Inter" for body, "Hind Siliguri" for Bangla words.
- Opens by double-clicking `index.html`, no server needed (no `fetch` of local JSON; data lives in JS files).
- Fully responsive (test at 360px, 768px, 1024px, 1440px).

## Proven patterns to reuse (reference theme)
Read `pharmacy-delivery/` (shared store + cart patterns) and `coworking-space/` (plan/room inquiry) in this repo (branch `main`) for structure. **Learn the patterns, do not copy their look, copy or brand.**
- **One shared planner module** (an IIFE exposing `window.Planner = { get, setDay, setMeals, setZone, setSlot, total, validate, reset, onChange }`) used by the landing page and the plan page so the summary stays in sync.
- **Event delegation with data attributes** (`data-day`, `data-meal`, `data-addon`) on `document`, so dynamically rendered cards work without re-binding.
- **Safe storage:** versioned keys (`tf.plan.v1`), every `localStorage` read/write wrapped in `try/catch`, parsed data validated and unknown ids dropped.
- **Escape every string** inserted with `innerHTML` through an `esc()` helper.
- **Forms:** 16px input text on mobile, correct `type`/`inputmode`/`autocomplete`, inline errors in one error box that scrolls into view.
- **Overlays:** drawer/modal/summary sheet share one scrim, lock body scroll while open, return focus to the trigger, `Esc` closes the top one.

## Images and video assets (important)
- Use **copyright-free CDN assets** loaded straight from their source, never downloaded: Unsplash (`images.unsplash.com`), Pexels (`images.pexels.com`), Pixabay (`cdn.pixabay.com`). Avatars from Unsplash portraits or `i.pravatar.cc`.
- **Every asset must match its context.** Rice, dal, fish curry, mixed vegetables, egg curry, khichuri and a full steel tiffin carrier should look like Bangladeshi home cooking, shot in real kitchens — not restaurant plating, not Thai or Japanese food.
- Add size parameters (`?w=900&q=80&auto=format&fit=crop`). Confirm each URL loads.
- Every `<img>` needs `alt`, `loading="lazy"` (except the hero), and an `onerror` fallback to a local SVG in `assets/img/`.
- List every asset in `assets/CREDITS.md` (URL, source, subject, licence).

## Design direction: "Ghorer Ranna"
- Mood: homely, warm, honest. Warm cream `#FBF4E7`, deep cocoa `#2B1D14`, terracotta `#C05A2A` (primary), turmeric `#E8A81C`, banana-leaf green `#3F6B45`, hairlines `#E8DCC6`.
- Motifs: a hand-drawn thali circle, a soft checkered tablecloth pattern (CSS), a stamped "home kitchen" badge.
- **Hero signature:** asymmetric split — left: big serif headline with a Bangla line, a "today's menu" strip and a plan CTA; right: a round tiffin-carrier stack (three plates) built in CSS over a food photo, each plate labelled.
- Menu cards: dish photo, Bangla name over English, portion icon, veg/non-veg dot, and a small "cooked today" label. Everything stays calm; no loud discount badges.

## Pages and functionality
### `index.html`
1. Navbar: Today's Menu, Weekly Menu, Plans, Kitchen, Contact, theme toggle, WhatsApp CTA.
2. Hero with today's menu strip (3 dishes), a "starts from ৳..." line and two CTAs (Build my plan, See weekly menu).
3. How it works: 4 steps (pick plan → choose dishes/days → confirm on WhatsApp → delivery at your slot).
4. Plan cards (weekly/monthly × lunch/dinner/both) with per-meal price, saving vs daily, and a "what's in a box" list.
5. **Today's menu** block: 4–5 dishes with veg/non-veg tags and the option to swap (explain swap limits).
6. Kitchen story: cook's photo, hygiene notes, oil/spice policy, capacity per day, no artificial colour claim (keep it factual).
7. Delivery zones table with cut-off times, plus a note that holiday dates pause billing.
8. Reviews with star distribution, FAQ accordion, big footer.

### `menu.html`
- Weekly rotation grid: 7 days × lunch/dinner, each cell linking to a dish panel.
- Filters: day, meal, veg/non-veg, and a search box; designed empty state and reset.
- Dish panel/drawer: photo, name (Bangla + English), ingredients, spice level, portion (rice in grams, curry in pieces), allergens note.
- "Repeat this dish in my plan" adds it to the planner and jumps to `plan.html`.
- Print-friendly weekly menu (`@media print`) so a customer can keep it on the fridge.

### `plan.html`
- Builder in three steps on one page: (1) plan length & meals, (2) days & dish swaps (limited, from data), (3) delivery zone, slot, contact.
- Live price summary: per-meal price × meals × days, zone charge, add-ons (extra roti, salad, dessert, protein upgrade), total and a per-day breakdown.
- Validation: at least one meal and one day, valid phone, zone with delivery available, address length, consent checkbox.
- Submit opens an encoded WhatsApp message; success screen shows the reference ID, the plan summary and "Save this plan" (local only, restorable).
- No payment, no confirmed delivery until the kitchen replies on WhatsApp.

### `policy.html` and `README.md`
- `policy.html`: tabbed sections (Privacy, Terms, Refund & pause, Delivery) linkable by hash.
- `README.md`: file structure, how to change brand/colours/fonts/WhatsApp, how to edit dishes/weekly rotation/plans/zones, how to set cut-off times, how to replace images, deploy notes.

## Data and config
```js
// data.js
dishes: [{ id, name, nameBn, meal, veg, spice, riceGrams, curryPieces, ingredients: [],
           allergens: [], image, day }]
plans: [{ id, name, meals: ["lunch"], lengthDays, pricePerMeal, saving, features: [] }]
addons: [{ id, name, price, unit }]
zones: [{ id, name, charge, cutoff, slots: [] }]
faqs: [{ q, a }]
```
```js
// config.js — the owner edits only this
const CONFIG = {
  brand: { name: "YOUR TIFFIN HOUSE", tagline: "Ghorer ranna, roj" },
  refPrefix: "TF",
  whatsappNumber: "8801XXXXXXXXX",
  currency: "৳",
  delivery: { maxMealsPerDay: 120, cutoffHoursBeforeSlot: 10, trialDays: 2 },
  storageKeys: { plan: "tf.plan.v1", theme: "tf.theme.v1", lastOrder: "tf.last.v1" }
};
```
Never hardcode these values elsewhere. Read them everywhere through `CONFIG`.

## WhatsApp message shape
```text
🍱 TIFFIN PLAN REQUEST — Ref: TF-...
👤 Name: ... · 📞 ... · 📍 Address: ...
🍽️ Plan: ... · Meals: ... · Days: ... days
🗓️ Starts: ... · ⏰ Slot: ...
🥘 Swaps: ... · 🧂 Spice: ... · ➕ Add-ons: ...
💰 Per day: ৳... · Delivery: ৳... · Total: ৳...
📝 Note: ...
```
Only open `wa.me` after the visitor chooses to continue; skip blank optional fields; keep the encoded text under ~1,800 characters. Add a floating WhatsApp bubble on every page that never overlaps back-to-top, toasts or the sticky bar.

## Quality checklist
- [ ] All files inside `tiffin-service/`; works by opening `index.html`; no console errors.
- [ ] Planner totals are correct for every meal/day/add-on/zone combination, and zero-state is handled.
- [ ] No health, weight-loss or allergen-free guarantee is claimed; allergens come from data.
- [ ] Weekly menu prints cleanly and reads well on a phone.
- [ ] Both themes polished; toggle saved across pages; no flash; system preference respected.
- [ ] Food images match Bangladeshi home cooking; fallbacks and credits complete.
- [ ] Meta, Open Graph, JSON-LD (`Menu`), favicon, README and policy complete.
- [ ] Layout checked at 360px, 768px, 1024px, 1440px; no horizontal scroll.

## Output
Build in this order: `index.html` → `menu.html` → `plan.html` → `policy.html` → `README.md`. Write files in full (no TODO placeholders). Finish with a short guide to editing dishes, weekly rotation, plan prices, zones, cut-off times and WhatsApp.
