/* ============================================================
   THALIBARI TIFFIN — owner configuration (EDIT HERE ONLY)
   Brand, WhatsApp number, contact, delivery rules and storage keys.
   Every page reads window.CONFIG; never hardcode these elsewhere.
   ============================================================ */
window.CONFIG = {
  brand: {
    name: 'Thalibari Tiffin',
    shortName: 'Thalibari',
    nameBn: 'থালিবাড়ি',
    tagline: 'Ghorer ranna, roj',
    taglineBn: 'ঘরের রান্না, রোজ'
  },
  refPrefix: 'TF',

  /* WhatsApp: international format, digits only (no +, spaces or dashes) */
  whatsappNumber: '8801712000002',
  whatsappHello: 'Assalamu alaikum, I would like to know about your tiffin plans.',

  phone: '01712-000002',
  phoneHref: '+8801712000002',
  email: 'hello@thalibari.example',
  address: 'House 14, Road 3, Mohammadia Housing, Mohammadpur, Dhaka 1207',
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=Mohammadpur+Dhaka',

  hours: {
    kitchen: 'Kitchen · Sat–Fri, 07:00–21:30',
    whatsapp: 'WhatsApp replies · 09:00–21:00',
    reply: 'We usually reply within an hour during kitchen hours.'
  },

  social: { facebook: '#', instagram: '#', youtube: '#' },

  currency: '৳',
  numberLocale: 'en-IN',

  delivery: {
    maxMealsPerDay: 120,          /* boxes the kitchen cooks per day, lunch + dinner */
    cutoffHoursBeforeSlot: 10,    /* default order/change cut-off; a zone may set its own */
    trialDays: 2,                 /* length of the trial plan (charged at the daily price) */
    startWithinDays: 30,          /* how far ahead a plan may start */
    maxSwapsPerWeek: 3,           /* dish swaps allowed in the weekly pattern */
    minAddressLength: 15
  },

  storageKeys: {
    plan: 'tf.plan.v1',
    theme: 'tf.theme.v1',
    lastOrder: 'tf.last.v1',
    saved: 'tf.saved.v1',
    portion: 'tf.portion.v1'
  }
};
