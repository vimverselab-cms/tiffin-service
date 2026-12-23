/* ============================================================
   THALIBARI TIFFIN — menu and plan data
   Dishes and the weekly rotation, plans, add-ons, portions,
   delivery zones, kitchen closures, sample reviews and FAQs.
   Images: Unsplash photo ids (the size is added in planner.js).
   ============================================================ */
window.DATA = {
  /* Week order used everywhere. Bangladesh weeks start on Saturday. */
  days: [
    { id: 'sat', label: 'Saturday', short: 'Sat', bn: 'শনিবার' },
    { id: 'sun', label: 'Sunday', short: 'Sun', bn: 'রবিবার' },
    { id: 'mon', label: 'Monday', short: 'Mon', bn: 'সোমবার' },
    { id: 'tue', label: 'Tuesday', short: 'Tue', bn: 'মঙ্গলবার' },
    { id: 'wed', label: 'Wednesday', short: 'Wed', bn: 'বুধবার' },
    { id: 'thu', label: 'Thursday', short: 'Thu', bn: 'বৃহস্পতিবার' },
    { id: 'fri', label: 'Friday', short: 'Fri', bn: 'শুক্রবার' }
  ],

  meals: [
    { id: 'lunch', label: 'Lunch', bn: 'দুপুর', icon: 'sun' },
    { id: 'dinner', label: 'Dinner', bn: 'রাত', icon: 'moon' }
  ],

  /* What every box holds besides the day's dishes */
  boxBase: {
    lunch: 'Steamed rice and a small bowl of the day\'s dal or bhaji come with every lunch.',
    dinner: 'Dinner comes with rice or hand-made atta roti, as listed for the day.'
  },

  spiceLevels: [
    { id: 'mild', label: 'Mild', bn: 'কম ঝাল' },
    { id: 'medium', label: 'Medium', bn: 'মাঝারি' },
    { id: 'hot', label: 'Hot', bn: 'বেশি ঝাল' }
  ],

  /* Portion preview and price (extra is per meal) */
  portions: [
    { id: 'regular', label: 'Regular', note: 'Right for most adults', riceExtra: 0, rotiExtra: 0, price: 0 },
    { id: 'large', label: 'Large', note: '+100 g rice or +1 roti per box', riceExtra: 100, rotiExtra: 1, price: 20 }
  ],

  /* role: main (swappable) or side. spice 0–3. riceGrams / roti = what comes in the box with this dish. */
  dishes: [
    /* ---------- Saturday ---------- */
    { id: 'rui-jhol', day: 'sat', meal: 'lunch', role: 'main', name: 'Rui fish jhol with potato', nameBn: 'রুই মাছের ঝোল', veg: false, spice: 2, riceGrams: 250, roti: 0, curryPieces: 2, pieceNote: 'medium rui pieces',
      ingredients: ['Rui fish', 'Potato', 'Onion', 'Turmeric', 'Cumin', 'Green chilli', 'Mustard oil', 'Coriander leaves'], allergens: ['Fish', 'Mustard'], image: 'photo-1654863404432-cac67587e25d', alt: 'Fish curry served with rice on a plate' },
    { id: 'lau-shak', day: 'sat', meal: 'lunch', role: 'side', name: 'Bottle-gourd leaf bhaji', nameBn: 'লাউ শাক ভাজি', veg: true, spice: 1, riceGrams: 0, roti: 0, curryPieces: 0, pieceNote: 'one small bowl',
      ingredients: ['Lau shak', 'Garlic', 'Dry red chilli', 'Soybean oil', 'Salt'], allergens: [], image: 'photo-1627035537702-ddca174d7987', alt: 'Green leafy vegetable dish in a white bowl' },
    { id: 'dim-bhuna', day: 'sat', meal: 'dinner', role: 'main', name: 'Egg bhuna', nameBn: 'ডিম ভুনা', veg: false, spice: 2, riceGrams: 200, roti: 0, curryPieces: 2, pieceNote: 'whole eggs',
      ingredients: ['Egg', 'Onion', 'Tomato', 'Ginger-garlic paste', 'Turmeric', 'Chilli powder', 'Garam masala', 'Soybean oil'], allergens: ['Egg'], image: 'photo-1764315197254-94385571df22', alt: 'Three eggs in a rich, spicy curry' },
    { id: 'masoor-dal', day: 'sat', meal: 'dinner', role: 'side', name: 'Red lentil dal', nameBn: 'মসুর ডাল', veg: true, spice: 1, riceGrams: 0, roti: 0, curryPieces: 0, pieceNote: 'one bowl, about 200 ml',
      ingredients: ['Masoor dal', 'Turmeric', 'Onion', 'Garlic', 'Cumin', 'Dry red chilli', 'Soybean oil'], allergens: [], image: 'photo-1630409349416-24884761a307', alt: 'White bowl of yellow lentil dal' },

    /* ---------- Sunday ---------- */
    { id: 'murgi-jhol', day: 'sun', meal: 'lunch', role: 'main', name: 'Chicken jhol with potato', nameBn: 'মুরগির ঝোল', veg: false, spice: 2, riceGrams: 250, roti: 0, curryPieces: 2, pieceNote: 'bone-in pieces',
      ingredients: ['Chicken (broiler)', 'Potato', 'Onion', 'Ginger', 'Garlic', 'Cumin', 'Turmeric', 'Soybean oil'], allergens: [], image: 'photo-1708782344490-9026aaa5eec7', alt: 'Bowl of chicken curry next to a bowl of rice' },
    { id: 'kumra-bhaji', day: 'sun', meal: 'lunch', role: 'side', name: 'Sweet pumpkin bhaji', nameBn: 'মিষ্টি কুমড়া ভাজি', veg: true, spice: 1, riceGrams: 0, roti: 0, curryPieces: 0, pieceNote: 'one small bowl',
      ingredients: ['Sweet pumpkin', 'Onion', 'Kalonji', 'Green chilli', 'Soybean oil'], allergens: [], image: 'photo-1627035537727-96e5d592bbb6', alt: 'Yellow and green vegetable dish in a white bowl' },
    { id: 'niramish', day: 'sun', meal: 'dinner', role: 'main', name: 'Mixed vegetable niramish with roti', nameBn: 'সবজি নিরামিষ', veg: true, spice: 1, riceGrams: 0, roti: 3, curryPieces: 0, pieceNote: 'one large bowl',
      ingredients: ['Cauliflower', 'Potato', 'Carrot', 'Beans', 'Green peas', 'Ginger', 'Panch phoron', 'Soybean oil', 'Atta (roti)'], allergens: ['Gluten (wheat)'], image: 'photo-1587040690786-b091531837a2', alt: 'Vegetable dish on a white plate' },
    { id: 'chola-dal', day: 'sun', meal: 'dinner', role: 'side', name: 'Chana dal with coconut', nameBn: 'ছোলার ডাল', veg: true, spice: 1, riceGrams: 0, roti: 0, curryPieces: 0, pieceNote: 'one bowl, about 200 ml',
      ingredients: ['Chana dal', 'Grated coconut', 'Cumin', 'Bay leaf', 'Turmeric', 'Ghee'], allergens: ['Milk (ghee)'], image: 'photo-1788603092417-a01e665e0ab2', alt: 'Bowl of rice and a bowl of dal on a wooden table' },

    /* ---------- Monday ---------- */
    { id: 'telapia-bhuna', day: 'mon', meal: 'lunch', role: 'main', name: 'Tilapia bhuna', nameBn: 'তেলাপিয়া ভুনা', veg: false, spice: 2, riceGrams: 250, roti: 0, curryPieces: 1, pieceNote: 'one large tilapia piece',
      ingredients: ['Tilapia fish', 'Onion', 'Tomato', 'Turmeric', 'Chilli powder', 'Coriander', 'Mustard oil'], allergens: ['Fish', 'Mustard'], image: 'photo-1652954008429-ce394eacbd7f', alt: 'A piece of fish cooked in a spiced curry' },
    { id: 'palong-shak', day: 'mon', meal: 'lunch', role: 'side', name: 'Spinach with garlic', nameBn: 'পালং শাক ভাজি', veg: true, spice: 1, riceGrams: 0, roti: 0, curryPieces: 0, pieceNote: 'one small bowl',
      ingredients: ['Spinach', 'Garlic', 'Onion', 'Green chilli', 'Soybean oil'], allergens: [], image: 'photo-1767114915936-745dd372f1d8', alt: 'Spinach dish served with flatbread' },
    { id: 'gorur-mangsho', day: 'mon', meal: 'dinner', role: 'main', name: 'Beef curry with potato', nameBn: 'গরুর মাংস আলু দিয়ে', veg: false, spice: 3, riceGrams: 200, roti: 0, curryPieces: 3, pieceNote: 'boneless pieces, about 110 g',
      ingredients: ['Beef', 'Potato', 'Onion', 'Ginger-garlic paste', 'Red chilli', 'Garam masala', 'Bay leaf', 'Soybean oil'], allergens: [], image: 'photo-1783684246811-e25d95439e0c', alt: 'Plate of stewed meat with potato wedges' },
    { id: 'shosha-salad', day: 'mon', meal: 'dinner', role: 'side', name: 'Cucumber and tomato salad', nameBn: 'শসা-টমেটো সালাদ', veg: true, spice: 0, riceGrams: 0, roti: 0, curryPieces: 0, pieceNote: 'one small cup',
      ingredients: ['Cucumber', 'Tomato', 'Onion', 'Green chilli', 'Lemon', 'Salt'], allergens: [], image: 'photo-1610192244261-3f33de3f55e4', alt: 'Fresh vegetable salad on a white plate' },

    /* ---------- Tuesday ---------- */
    { id: 'mach-bhaja', day: 'tue', meal: 'lunch', role: 'main', name: 'Fried fish with dal', nameBn: 'মাছ ভাজা ও ডাল', veg: false, spice: 1, riceGrams: 250, roti: 0, curryPieces: 2, pieceNote: 'fried katla pieces',
      ingredients: ['Katla fish', 'Turmeric', 'Chilli powder', 'Salt', 'Mustard oil', 'Masoor dal'], allergens: ['Fish', 'Mustard'], image: 'photo-1786222084052-fb6f27bfb135', alt: 'Fried fish on a banana leaf with bowls of curry and vegetables' },
    { id: 'alu-potol', day: 'tue', meal: 'lunch', role: 'side', name: 'Potato and pointed-gourd bhaji', nameBn: 'আলু-পটল ভাজি', veg: true, spice: 1, riceGrams: 0, roti: 0, curryPieces: 0, pieceNote: 'one small bowl',
      ingredients: ['Potato', 'Potol (pointed gourd)', 'Onion', 'Turmeric', 'Soybean oil'], allergens: [], image: 'photo-1554054204-b2f70b09d031', alt: 'Cooked mixed vegetables in a bowl' },
    { id: 'murgi-bhuna', day: 'tue', meal: 'dinner', role: 'main', name: 'Chicken bhuna', nameBn: 'মুরগি ভুনা', veg: false, spice: 2, riceGrams: 200, roti: 0, curryPieces: 2, pieceNote: 'bone-in pieces',
      ingredients: ['Chicken (broiler)', 'Onion', 'Tomato', 'Yoghurt', 'Ginger-garlic paste', 'Garam masala', 'Soybean oil'], allergens: ['Milk (yoghurt)'], image: 'photo-1768179669433-bd9d52949c20', alt: 'Chicken curry with rice and salad' },
    { id: 'mug-dal', day: 'tue', meal: 'dinner', role: 'side', name: 'Roasted moong dal', nameBn: 'মুগ ডাল', veg: true, spice: 0, riceGrams: 0, roti: 0, curryPieces: 0, pieceNote: 'one bowl, about 200 ml',
      ingredients: ['Moong dal', 'Ginger', 'Turmeric', 'Cumin', 'Ghee'], allergens: ['Milk (ghee)'], image: 'photo-1630409349416-24884761a307', alt: 'White bowl of yellow lentil dal' },

    /* ---------- Wednesday ---------- */
    { id: 'chingri-lau', day: 'wed', meal: 'lunch', role: 'main', name: 'Small prawns with bottle gourd', nameBn: 'চিংড়ি লাউ', veg: false, spice: 2, riceGrams: 250, roti: 0, curryPieces: 5, pieceNote: 'small river prawns',
      ingredients: ['Prawns', 'Bottle gourd', 'Onion', 'Turmeric', 'Cumin', 'Green chilli', 'Soybean oil'], allergens: ['Crustaceans (prawn)'], image: 'photo-1761545832792-535fafbad368', alt: 'Prawns in sauce with mixed vegetables' },
    { id: 'dherosh-bhaji', day: 'wed', meal: 'lunch', role: 'side', name: 'Okra bhaji', nameBn: 'ঢেঁড়স ভাজি', veg: true, spice: 1, riceGrams: 0, roti: 0, curryPieces: 0, pieceNote: 'one small bowl',
      ingredients: ['Okra', 'Onion', 'Turmeric', 'Green chilli', 'Soybean oil'], allergens: [], image: 'photo-1789991894901-440c1f00edb3', alt: 'Meal of dal, rice, roti and okra on a leaf plate' },
    { id: 'khashi', day: 'wed', meal: 'dinner', role: 'main', name: 'Mutton curry (mid-week special)', nameBn: 'খাসির মাংস', veg: false, spice: 3, riceGrams: 200, roti: 0, curryPieces: 2, pieceNote: 'bone-in pieces, about 100 g',
      ingredients: ['Mutton', 'Onion', 'Yoghurt', 'Ginger-garlic paste', 'Red chilli', 'Cardamom', 'Cinnamon', 'Soybean oil'], allergens: ['Milk (yoghurt)'], image: 'photo-1777613112871-a1d4920a942f', alt: 'Spicy curry served in clay pots' },
    { id: 'badhakopi', day: 'wed', meal: 'dinner', role: 'side', name: 'Cabbage and peas bhaji', nameBn: 'বাঁধাকপি ভাজি', veg: true, spice: 1, riceGrams: 0, roti: 0, curryPieces: 0, pieceNote: 'one small bowl',
      ingredients: ['Cabbage', 'Green peas', 'Potato', 'Cumin', 'Turmeric', 'Soybean oil'], allergens: [], image: 'photo-1588166524941-3bf61a9c41db', alt: 'Green vegetable dish on a white plate' },

    /* ---------- Thursday ---------- */
    { id: 'polao-roast', day: 'thu', meal: 'lunch', role: 'main', name: 'Polao with chicken roast', nameBn: 'পোলাও ও মুরগির রোস্ট', veg: false, spice: 1, riceGrams: 280, roti: 0, curryPieces: 1, pieceNote: 'one quarter chicken',
      ingredients: ['Chinigura rice', 'Chicken', 'Yoghurt', 'Ghee', 'Onion', 'Cardamom', 'Cinnamon', 'Sugar'], allergens: ['Milk (ghee, yoghurt)'], image: 'photo-1588644525273-f37b60d78512', alt: 'Cooked rice with vegetables on a plate' },
    { id: 'shosha-raita', day: 'thu', meal: 'lunch', role: 'side', name: 'Cucumber raita', nameBn: 'শসার রায়তা', veg: true, spice: 0, riceGrams: 0, roti: 0, curryPieces: 0, pieceNote: 'one small cup',
      ingredients: ['Yoghurt', 'Cucumber', 'Roasted cumin', 'Salt'], allergens: ['Milk (yoghurt)'], image: 'photo-1708782343717-be4ea260249a', alt: 'Flatbread on a white plate next to a bowl of yoghurt' },
    { id: 'ghugni', day: 'thu', meal: 'dinner', role: 'main', name: 'Chickpea ghugni with roti', nameBn: 'ঘুগনি ও রুটি', veg: true, spice: 2, riceGrams: 0, roti: 3, curryPieces: 0, pieceNote: 'one large bowl',
      ingredients: ['Dried chickpeas', 'Potato', 'Onion', 'Tamarind', 'Roasted cumin', 'Green chilli', 'Atta (roti)'], allergens: ['Gluten (wheat)'], image: 'photo-1576846806147-8065a16f89b0', alt: 'Roti served with a cooked dish' },
    { id: 'lal-shak', day: 'thu', meal: 'dinner', role: 'side', name: 'Red amaranth bhaji', nameBn: 'লাল শাক ভাজি', veg: true, spice: 1, riceGrams: 0, roti: 0, curryPieces: 0, pieceNote: 'one small bowl',
      ingredients: ['Lal shak', 'Garlic', 'Dry red chilli', 'Soybean oil'], allergens: [], image: 'photo-1588166524941-3bf61a9c41db', alt: 'Green vegetable dish on a white plate' },

    /* ---------- Friday ---------- */
    { id: 'bhuna-khichuri', day: 'fri', meal: 'lunch', role: 'main', name: 'Bhuna khichuri with egg', nameBn: 'ভুনা খিচুড়ি ও ডিম', veg: false, spice: 1, riceGrams: 300, roti: 0, curryPieces: 1, pieceNote: 'one fried egg',
      ingredients: ['Rice', 'Moong dal', 'Egg', 'Ghee', 'Onion', 'Ginger', 'Bay leaf', 'Green chilli'], allergens: ['Egg', 'Milk (ghee)'], image: 'photo-1630409351211-d62ab2d24da4', alt: 'Yellow khichuri on a white plate' },
    { id: 'bhorta-duo', day: 'fri', meal: 'lunch', role: 'side', name: 'Potato and aubergine bhorta', nameBn: 'আলু ও বেগুন ভর্তা', veg: true, spice: 2, riceGrams: 0, roti: 0, curryPieces: 0, pieceNote: 'two scoops',
      ingredients: ['Potato', 'Aubergine', 'Onion', 'Green chilli', 'Coriander leaves', 'Mustard oil'], allergens: ['Mustard'], image: 'photo-1794468506778-54c1795380d3', alt: 'Metal tray with bowls of rice, dal, vegetable curry, salad and flatbread' },
    { id: 'beef-tehari', day: 'fri', meal: 'dinner', role: 'main', name: 'Beef tehari', nameBn: 'বিফ তেহারি', veg: false, spice: 2, riceGrams: 280, roti: 0, curryPieces: 3, pieceNote: 'small boneless pieces',
      ingredients: ['Chinigura rice', 'Beef', 'Potato', 'Yoghurt', 'Mustard oil', 'Green chilli', 'Garam masala'], allergens: ['Milk (yoghurt)', 'Mustard'], image: 'photo-1772469597765-ff29d5616fb7', alt: 'Plate of spiced rice with meat, egg and cucumber' },
    { id: 'payesh', day: 'fri', meal: 'dinner', role: 'side', name: 'Rice payesh', nameBn: 'চালের পায়েস', veg: true, spice: 0, riceGrams: 0, roti: 0, curryPieces: 0, pieceNote: 'one small cup',
      ingredients: ['Milk', 'Kalijira rice', 'Sugar', 'Cardamom', 'Raisins', 'Cashew'], allergens: ['Milk', 'Tree nuts (cashew)'], image: 'photo-1777613112969-d7511ddfbe15', alt: 'Bowl of creamy rice pudding' }
  ],

  /* Price of a single box bought day by day (used for savings and the trial) */
  dailyPrice: { lunch: 170, dinner: 160 },

  /* length: weekly or monthly. weeks = how many weeks the weekly pattern runs. lengthDays = calendar span. */
  plans: [
    { id: 'weekly-lunch', length: 'weekly', name: 'Weekly lunch', meals: ['lunch'], weeks: 1, lengthDays: 7, pricePerMeal: 150,
      features: ['Rice, dal or bhaji and the day\'s main', 'Pick your delivery days', 'Up to 3 dish swaps a week'] },
    { id: 'weekly-dinner', length: 'weekly', name: 'Weekly dinner', meals: ['dinner'], weeks: 1, lengthDays: 7, pricePerMeal: 140,
      features: ['Rice or roti with the day\'s main', 'Evening slot after work', 'Up to 3 dish swaps a week'] },
    { id: 'weekly-both', length: 'weekly', name: 'Weekly lunch + dinner', meals: ['lunch', 'dinner'], weeks: 1, lengthDays: 7, pricePerMeal: 140,
      features: ['Two boxes a day, two slots', 'Different main at every meal', 'Up to 3 dish swaps a week'] },
    { id: 'monthly-lunch', length: 'monthly', name: 'Monthly lunch', meals: ['lunch'], weeks: 4, lengthDays: 28, pricePerMeal: 135,
      features: ['Four weeks of lunch', 'Holiday closures pause billing', 'Pause up to 3 days with notice'] },
    { id: 'monthly-dinner', length: 'monthly', name: 'Monthly dinner', meals: ['dinner'], weeks: 4, lengthDays: 28, pricePerMeal: 125,
      features: ['Four weeks of dinner', 'Holiday closures pause billing', 'Pause up to 3 days with notice'] },
    { id: 'monthly-both', length: 'monthly', name: 'Monthly lunch + dinner', meals: ['lunch', 'dinner'], weeks: 4, lengthDays: 28, pricePerMeal: 125,
      features: ['Our best per-meal price', 'Priority on the 120-box daily cap', 'Pause up to 3 days with notice'] }
  ],

  /* unit: meal (× every box), day (× delivery days), week (× weeks). max = most per unit. */
  addons: [
    { id: 'extra-roti', name: 'Extra roti', nameBn: 'বাড়তি রুটি', price: 10, unit: 'meal', max: 4, icon: 'circle-dot', note: 'Hand-made atta roti, per piece' },
    { id: 'salad', name: 'Fresh salad cup', nameBn: 'সালাদ', price: 25, unit: 'meal', max: 1, icon: 'leaf', note: 'Cucumber, tomato, onion, lemon' },
    { id: 'dessert', name: 'Dessert of the day', nameBn: 'মিষ্টান্ন', price: 45, unit: 'day', max: 1, icon: 'cake-slice', note: 'Payesh, firni or semai; contains milk' },
    { id: 'protein', name: 'Protein upgrade', nameBn: 'বাড়তি পিস', price: 50, unit: 'meal', max: 1, icon: 'drumstick', note: 'One extra piece of fish, meat or egg' }
  ],

  /* charge = per delivery drop (lunch and dinner are separate drops). cutoff = hours before the slot starts. */
  zones: [
    { id: 'mohammadpur', name: 'Mohammadpur', area: 'Kitchen zone', charge: 0, cutoff: 10, active: true,
      slots: [
        { id: 'l1', meal: 'lunch', label: '12:30–13:30', start: '12:30' },
        { id: 'l2', meal: 'lunch', label: '13:30–14:30', start: '13:30' },
        { id: 'd1', meal: 'dinner', label: '19:30–20:30', start: '19:30' },
        { id: 'd2', meal: 'dinner', label: '20:30–21:30', start: '20:30' }
      ] },
    { id: 'lalmatia', name: 'Lalmatia & Asad Gate', area: 'Next door', charge: 20, cutoff: 10, active: true,
      slots: [
        { id: 'l1', meal: 'lunch', label: '12:30–13:30', start: '12:30' },
        { id: 'l2', meal: 'lunch', label: '13:30–14:30', start: '13:30' },
        { id: 'd1', meal: 'dinner', label: '19:30–20:30', start: '19:30' },
        { id: 'd2', meal: 'dinner', label: '20:30–21:30', start: '20:30' }
      ] },
    { id: 'dhanmondi', name: 'Dhanmondi', area: 'Road 1 to 32', charge: 25, cutoff: 10, active: true,
      slots: [
        { id: 'l1', meal: 'lunch', label: '13:00–14:00', start: '13:00' },
        { id: 'd1', meal: 'dinner', label: '20:00–21:00', start: '20:00' }
      ] },
    { id: 'shyamoli', name: 'Shyamoli & Adabor', area: 'Ring Road side', charge: 25, cutoff: 10, active: true,
      slots: [
        { id: 'l1', meal: 'lunch', label: '12:45–13:45', start: '12:45' },
        { id: 'd1', meal: 'dinner', label: '19:45–20:45', start: '19:45' }
      ] },
    { id: 'farmgate', name: 'Farmgate & Tejgaon', area: 'Offices and hostels', charge: 35, cutoff: 12, active: true,
      slots: [
        { id: 'l1', meal: 'lunch', label: '13:00–14:00', start: '13:00' },
        { id: 'd1', meal: 'dinner', label: '20:00–21:00', start: '20:00' }
      ] },
    { id: 'mirpur', name: 'Mirpur 1, 2 & 10', area: 'Up to Mirpur 10 circle', charge: 40, cutoff: 12, active: true,
      slots: [
        { id: 'l1', meal: 'lunch', label: '13:15–14:15', start: '13:15' },
        { id: 'd1', meal: 'dinner', label: '20:15–21:15', start: '20:15' }
      ] },
    { id: 'uttara', name: 'Uttara', area: 'Sector 1 to 14', charge: 60, cutoff: 14, active: false, note: 'Not delivering yet — ask on WhatsApp to join the waiting list.',
      slots: [] }
  ],

  /* Kitchen closed on these dates: they are skipped and not billed */
  closures: [
    { date: '2026-12-31', label: 'Kitchen deep clean' },
    { date: '2027-02-21', label: 'Shaheed Dibosh' },
    { date: '2027-03-09', label: 'Eid-ul-Fitr break' },
    { date: '2027-03-10', label: 'Eid-ul-Fitr break' },
    { date: '2027-03-11', label: 'Eid-ul-Fitr break' },
    { date: '2027-03-26', label: 'Independence Day' }
  ],


  /* Sample reviews for the theme (replace with your own customers' words) */
  reviews: [
    { name: 'Tanvir H.', role: 'Student, Dhaka University', rating: 5, text: 'Tastes like my mother\'s fish jhol, only less oil. The rice portion is honest and the box is still warm at 1 pm.', avatar: 12 },
    { name: 'Nusrat J.', role: 'Bank officer, Farmgate', rating: 5, text: 'I order lunch for three of us at the office. The WhatsApp reply is quick and they remember who wants it mild.', avatar: 47 },
    { name: 'Arif R.', role: 'Bachelor mess, Lalmatia', rating: 4, text: 'Good food, fair price. Mutton Wednesday is the best day. Dinner slot was late twice during heavy rain.', avatar: 33 },
    { name: 'Sadia K.', role: 'Freelancer, Mohammadpur', rating: 5, text: 'I swap the beef day for egg bhuna and they never mix it up. Shak and dal every day is what I wanted.', avatar: 45 },
    { name: 'Imran S.', role: 'Engineer, Tejgaon', rating: 4, text: 'Monthly plan works out cheaper than the canteen. I add the extra roti on ghugni nights.', avatar: 59 },
    { name: 'Farhana A.', role: 'Nursing student, Shyamoli', rating: 3, text: 'Taste is very homely. I would like more fish days in the rotation, and the Friday tehari is a little spicy for me.', avatar: 26 },
    { name: 'Mahmud P.', role: 'Retired teacher, Dhanmondi', rating: 5, text: 'Soft rice, light curry, nothing too greasy. My daughter set it up for me and I just say yes on WhatsApp.', avatar: 68 },
    { name: 'Rafi B.', role: 'Startup team of 6, Mirpur', rating: 4, text: 'Reliable for our team lunch. The cut-off the night before took a week to get used to.', avatar: 15 }
  ],

  faqs: [
    { q: 'When do I need to order or change something?', a: 'Changes must reach us at least the cut-off hours before your slot starts: 10 hours for most zones, 12 to 14 hours for farther ones. For a 13:00 lunch that means 03:00, so in practice send changes by the night before.' },
    { q: 'How do I pay?', a: 'This website never takes payment. After we confirm your plan on WhatsApp we send bKash, Nagad or bank details. Weekly plans are paid before the first box, monthly plans in two halves.' },
    { q: 'What exactly is in a box?', a: 'Lunch: about 250 g of rice, the day\'s main (2 pieces in most curries) and a bhaji or dal. Dinner: rice or three roti with the main and a side. Portion sizes are listed on every dish in the weekly menu.' },
    { q: 'Can I swap a dish I do not eat?', a: 'Yes. In the plan builder you can swap up to three mains a week for another main cooked for the same meal that week. Swaps follow the same cut-off as other changes.' },
    { q: 'Is the food suitable for allergies or a medical diet?', a: 'We list every ingredient and the common allergens for each dish, but our kitchen handles fish, prawns, milk, eggs, wheat, mustard and nuts every day. We cannot promise an allergen-free box or a medical or weight-loss diet.' },
    { q: 'How do the steel carriers work?', a: 'Food comes in a sealed steel tiffin carrier. Leave yesterday\'s empty carrier with the rider at your next delivery. A lost carrier is charged at ৳450.' },
    { q: 'What happens on holidays?', a: 'The kitchen closes on the dates listed in our delivery section. Those days are skipped and not billed; your plan simply runs a day longer.' },
    { q: 'Can I pause my plan?', a: 'Monthly plans can pause up to three delivery days with notice before the cut-off. Paused days move to the end of the plan.' }
  ]
};
