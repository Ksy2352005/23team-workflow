/* ABM — static catalog: industries, establishment profiles, countries.
   Everything here is configuration. Adding an industry or a business type means
   adding an entry here, not building a new app. */
window.ABM = window.ABM || {};

ABM.catalog = {
  industries: [
    { id: 'food', name: 'Food & Beverage', status: 'available', icon: 'cup',
      blurb: 'Restaurants, cafés, bars, bakeries, fast food and catering.',
      includes: ['Restaurants', 'Cafés and coffee shops', 'Bars and pubs', 'Nightclubs', 'Bakeries', 'Pastry shops', 'Fast food', 'Takeaway businesses', 'Catering'] },
    { id: 'hospitality', name: 'Hospitality & Accommodation', status: 'soon', icon: 'bed',
      blurb: 'Hotels, resorts, hostels and serviced apartments.',
      includes: ['Hotels', 'Resorts', 'Hostels', 'Guesthouses', 'Serviced apartments'] },
    { id: 'beauty', name: 'Beauty & Personal Care', status: 'soon', icon: 'scissors',
      blurb: 'Salons, barbershops, nail studios, spas and massage.',
      includes: ['Beauty salons', 'Hair salons', 'Barbershops', 'Nail studios', 'Spas', 'Massage centres'] },
    { id: 'health', name: 'Healthcare & Medical', status: 'soon', icon: 'pulse',
      blurb: 'Clinics, dental, dermatology, physiotherapy and diagnostics.',
      includes: ['Medical clinics', 'Dental clinics', 'Dermatology', 'Physiotherapy', 'Diagnostic centres'] },
    { id: 'ecommerce', name: 'E-commerce & Online Shops', status: 'soon', icon: 'bag',
      blurb: 'Fashion, cosmetics, jewellery, electronics and online brands.',
      includes: ['Fashion', 'Cosmetics', 'Skincare', 'Jewellery', 'Electronics', 'Furniture', 'Online brands'] }
  ],

  sizes: [
    { id: '1-5', label: '1–5', staff: 4, scale: 0.32 },
    { id: '6-10', label: '6–10', staff: 8, scale: 0.55 },
    { id: '11-30', label: '11–30', staff: 18, scale: 1 },
    { id: '31-50', label: '31–50', staff: 38, scale: 1.7 },
    { id: '51-100', label: '51–100', staff: 68, scale: 2.8 },
    { id: '100+', label: '100+', staff: 115, scale: 4.4 }
  ],

  // currency per country; rate = units of that currency per 1 HUF (sample data is built in HUF)
  countries: [
    ['Hungary', 'HUF', 1], ['Austria', 'EUR', 1 / 400], ['Germany', 'EUR', 1 / 400], ['Slovakia', 'EUR', 1 / 400],
    ['Slovenia', 'EUR', 1 / 400], ['Croatia', 'EUR', 1 / 400], ['Italy', 'EUR', 1 / 400], ['France', 'EUR', 1 / 400],
    ['Spain', 'EUR', 1 / 400], ['Netherlands', 'EUR', 1 / 400], ['Ireland', 'EUR', 1 / 400], ['Romania', 'RON', 1 / 80],
    ['Czech Republic', 'CZK', 1 / 16], ['Poland', 'PLN', 1 / 93], ['Serbia', 'RSD', 1 / 3.4], ['United Kingdom', 'GBP', 1 / 465],
    ['Switzerland', 'CHF', 1 / 420], ['Türkiye', 'TRY', 1 / 11], ['United Arab Emirates', 'AED', 1 / 100],
    ['Saudi Arabia', 'SAR', 1 / 98], ['Qatar', 'QAR', 1 / 101], ['United States', 'USD', 1 / 370], ['Canada', 'CAD', 1 / 270]
  ].map(([name, cur, rate]) => ({ name, cur, rate })),

  /* Establishment profiles. Prices in HUF. recipe: ingredient id -> quantity per item sold.
     hero: the ingredient that is short tomorrow in the demo (drives the AI's stock story). */
  types: {
    restaurant: {
      label: 'Restaurant', icon: 'utensils', base: 980000, foodCost: 0.31, guest: 'guests', hours: [11, 23],
      channels: { dine: 0.62, take: 0.14, deliv: 0.24 }, tables: 22, hero: 'chicken', reservations: true,
      products: [
        ['Chicken paprikash', 'Mains', 4890, 14, { chicken: 0.25, sourcream: 0.08, flour: 0.03, paprika: 0.01 }],
        ['Grilled chicken breast', 'Mains', 5290, 10, { chicken: 0.22, potatoes: 0.2, lettuce: 0.05 }],
        ['Beef goulash soup', 'Soups', 2990, 12, { beef: 0.15, potatoes: 0.1, paprika: 0.005 }],
        ['Caesar salad', 'Starters', 3890, 9, { chicken: 0.12, lettuce: 0.15, parmesan: 0.02 }],
        ['Pasta carbonara', 'Mains', 4490, 9, { pasta: 0.12, bacon: 0.06, eggs: 2, parmesan: 0.02 }],
        ['Fish & chips', 'Mains', 5690, 7, { fish: 0.2, potatoes: 0.25, flour: 0.04, oil: 0.05 }],
        ['House beef burger', 'Mains', 4990, 10, { beef: 0.18, buns: 1, cheese: 0.03 }],
        ['Somlói galuska', 'Desserts', 2490, 8, { cream: 0.05, flour: 0.03, eggs: 1 }],
        ['House lemonade', 'Drinks', 1490, 11, { lemons: 0.1 }],
        ['Glass of wine', 'Drinks', 1890, 10, { wine: 0.15 }]
      ],
      ingredients: {
        chicken: ['Chicken breast', 'kg', 2200, 'meat'], beef: ['Beef', 'kg', 4200, 'meat'], fish: ['Cod fillet', 'kg', 5200, 'fish'],
        potatoes: ['Potatoes', 'kg', 350, 'veg'], lettuce: ['Romaine lettuce', 'kg', 900, 'veg'], parmesan: ['Parmesan', 'kg', 7800, 'dairy'],
        pasta: ['Spaghetti', 'kg', 900, 'dry'], bacon: ['Guanciale', 'kg', 3800, 'meat'], eggs: ['Eggs', 'pcs', 75, 'dairy'],
        flour: ['Flour', 'kg', 300, 'dry'], oil: ['Sunflower oil', 'L', 900, 'dry'], sourcream: ['Sour cream', 'kg', 1400, 'dairy'],
        paprika: ['Sweet paprika', 'kg', 6000, 'dry'], buns: ['Brioche buns', 'pcs', 120, 'bakery'], cheese: ['Cheddar', 'kg', 3600, 'dairy'],
        cream: ['Whipping cream', 'L', 1600, 'dairy'], lemons: ['Lemons', 'kg', 900, 'veg'], wine: ['House wine', 'L', 2400, 'drinks']
      },
      suppliers: { meat: 'Alföld Meat Co.', fish: 'Adria Fish Trading', veg: 'Green Valley Produce', dairy: 'Tiszta Dairy', dry: 'Metro-style Wholesale', bakery: 'Pékmester Bakery Supply', drinks: 'Tokaj Wine House' },
      roles: [['Head chef', 'Kitchen', 1, 'monthly', 780000], ['Sous chef', 'Kitchen', 1, 'monthly', 620000], ['Line cook', 'Kitchen', 3, 'hourly', 2900], ['Kitchen assistant', 'Kitchen', 2, 'hourly', 2300], ['Floor manager', 'Front of house', 1, 'monthly', 640000], ['Waiter', 'Front of house', 4, 'hourly', 2400], ['Host', 'Front of house', 1, 'hourly', 2300], ['Bartender', 'Bar', 2, 'hourly', 2600], ['Dishwasher', 'Kitchen', 1, 'hourly', 2100]],
      invRole: 'Sous chef',
      praise: ['The chicken paprikash was outstanding', 'Friendly, attentive staff', 'Cosy atmosphere, great for dinner', 'Generous portions and fair prices', 'Best goulash soup in the area'],
      complaints: ['Slow service at weekends', 'Long wait for a table without booking', 'Delivery arrived lukewarm', 'Noisy on Friday nights'],
      posts: ['Reel: Friday night at the pass', 'Photo: chicken paprikash close-up', 'Carousel: meet the kitchen team', 'Reel: goulash from scratch', 'Photo: terrace at golden hour', 'Reel: plating the Somlói', 'Carousel: new autumn menu', 'Photo: wine pairing night']
    },
    cafe: {
      label: 'Café / Coffee Shop', icon: 'cup', base: 420000, foodCost: 0.26, guest: 'customers', hours: [7, 19],
      channels: { dine: 0.48, take: 0.44, deliv: 0.08 }, tables: 12, hero: 'milk', reservations: false,
      products: [
        ['Flat white', 'Coffee', 1290, 16, { beans: 0.018, milk: 0.15 }],
        ['Cappuccino', 'Coffee', 1190, 14, { beans: 0.018, milk: 0.16 }],
        ['Caffè latte', 'Coffee', 1290, 12, { beans: 0.018, milk: 0.24 }],
        ['Espresso', 'Coffee', 790, 8, { beans: 0.018 }],
        ['Oat latte', 'Coffee', 1490, 9, { beans: 0.018, oatmilk: 0.24 }],
        ['Matcha latte', 'Tea', 1590, 6, { matcha: 0.004, milk: 0.22 }],
        ['Butter croissant', 'Pastries', 990, 12, { croissants: 1 }],
        ['Cinnamon roll', 'Pastries', 1190, 8, { rolls: 1 }],
        ['Avocado toast', 'Food', 2790, 7, { bread: 0.1, avocados: 1, eggs: 1 }],
        ['Fresh orange juice', 'Drinks', 1390, 5, { oranges: 0.5 }]
      ],
      ingredients: {
        beans: ['Coffee beans', 'kg', 9500, 'coffee'], milk: ['Whole milk', 'L', 380, 'dairy'], oatmilk: ['Oat milk', 'L', 900, 'dairy'],
        matcha: ['Matcha powder', 'kg', 32000, 'coffee'], croissants: ['Butter croissants', 'pcs', 260, 'bakery'], rolls: ['Cinnamon rolls', 'pcs', 320, 'bakery'],
        bread: ['Sourdough bread', 'kg', 1400, 'bakery'], avocados: ['Avocados', 'pcs', 220, 'veg'], eggs: ['Eggs', 'pcs', 75, 'dairy'],
        oranges: ['Oranges', 'kg', 600, 'veg'], cups: ['Takeaway cups', 'pcs', 35, 'packaging']
      },
      suppliers: { coffee: 'Roast Lab Coffee', dairy: 'Tiszta Dairy', bakery: 'Pékmester Bakery Supply', veg: 'Green Valley Produce', packaging: 'EcoPack Supplies' },
      roles: [['Shift supervisor', 'Floor', 1, 'monthly', 520000], ['Head barista', 'Bar', 1, 'monthly', 480000], ['Barista', 'Bar', 4, 'hourly', 2300], ['Kitchen assistant', 'Kitchen', 1, 'hourly', 2200], ['Cashier', 'Floor', 2, 'hourly', 2100]],
      invRole: 'Head barista',
      praise: ['Best flat white in the neighbourhood', 'Lovely baristas, always smiling', 'Croissants are fresh and buttery', 'Perfect place to work with a laptop', 'Beautiful latte art'],
      complaints: ['Long queue in the morning rush', 'Oat milk sold out in the afternoon', 'Hard to find a free table at weekends', 'Takeaway lids leak'],
      posts: ['Reel: morning rush in 15 seconds', 'Photo: flat white latte art', 'Carousel: our single-origin beans', 'Reel: croissant pull-apart', 'Photo: window seat on a rainy day', 'Reel: matcha whisking ASMR', 'Carousel: meet the baristas', 'Photo: cinnamon rolls fresh from the oven']
    },
    bar: {
      label: 'Bar / Pub', icon: 'glass', base: 760000, foodCost: 0.23, guest: 'guests', hours: [16, 26],
      channels: { dine: 0.9, take: 0.06, deliv: 0.04 }, tables: 18, hero: 'limes', reservations: true,
      products: [
        ['Gin & tonic', 'Cocktails', 2690, 14, { gin: 0.04, tonic: 0.2, limes: 0.5 }],
        ['Aperol spritz', 'Cocktails', 2490, 12, { aperol: 0.06, prosecco: 0.09 }],
        ['Draught beer 0.5 L', 'Beer', 1290, 22, { beer: 0.5 }],
        ['Mojito', 'Cocktails', 2790, 10, { rum: 0.05, limes: 1, mint: 0.01 }],
        ['Glass of wine', 'Wine', 1690, 9, { wine: 0.15 }],
        ['Pálinka shot', 'Spirits', 1490, 8, { palinka: 0.04 }],
        ['Loaded nachos', 'Food', 2990, 6, { nachos: 0.15, cheese: 0.05 }],
        ['Chicken wings', 'Food', 3490, 6, { wings: 0.3 }]
      ],
      ingredients: {
        gin: ['Gin', 'L', 9000, 'spirits'], tonic: ['Tonic water', 'L', 900, 'soft'], limes: ['Limes', 'pcs', 90, 'fruit'],
        aperol: ['Aperol', 'L', 7000, 'spirits'], prosecco: ['Prosecco', 'L', 3200, 'wine'], beer: ['Draught beer', 'L', 1100, 'beer'],
        rum: ['White rum', 'L', 8000, 'spirits'], mint: ['Fresh mint', 'kg', 6000, 'fruit'], wine: ['House wine', 'L', 2400, 'wine'],
        palinka: ['Pálinka', 'L', 12000, 'spirits'], nachos: ['Tortilla chips', 'kg', 2600, 'food'], cheese: ['Cheddar sauce', 'kg', 3600, 'food'],
        wings: ['Chicken wings', 'kg', 2300, 'food'], ice: ['Ice', 'kg', 150, 'soft']
      },
      suppliers: { spirits: 'Danube Spirits Wholesale', soft: 'FreshFizz Drinks', fruit: 'Green Valley Produce', wine: 'Tokaj Wine House', beer: 'Budapest Craft Brewery', food: 'Metro-style Wholesale' },
      roles: [['Bar manager', 'Management', 1, 'monthly', 640000], ['Head bartender', 'Bar', 1, 'monthly', 520000], ['Bartender', 'Bar', 4, 'hourly', 2600], ['Barback', 'Bar', 2, 'hourly', 2100], ['Waiter', 'Floor', 3, 'hourly', 2300], ['Security', 'Door', 2, 'hourly', 2800]],
      invRole: 'Head bartender',
      praise: ['Great cocktails and friendly bartenders', 'Amazing atmosphere on Fridays', 'Best gin & tonic in town', 'Good music, not too loud early on', 'Fair prices for the area'],
      complaints: ['Slow service at the bar on weekends', 'Too loud after 11 pm', 'Long wait for food orders', 'Mojito ran out of mint'],
      posts: ['Reel: cocktail of the week', 'Photo: neon sign at night', 'Carousel: meet the bar team', 'Reel: Friday night crowd', 'Photo: gin & tonic garnish', 'Reel: live DJ set', 'Carousel: happy hour menu', 'Photo: pálinka tasting board']
    },
    bakery: {
      label: 'Bakery / Pastry Shop', icon: 'croissant', base: 380000, foodCost: 0.29, guest: 'customers', hours: [6, 18],
      channels: { dine: 0.22, take: 0.7, deliv: 0.08 }, tables: 8, hero: 'butter', reservations: false,
      products: [
        ['Sourdough loaf', 'Bread', 1690, 14, { flour: 0.5, yeast: 0.01 }],
        ['Butter croissant', 'Viennoiserie', 690, 16, { flour: 0.06, butter: 0.035 }],
        ['Pain au chocolat', 'Viennoiserie', 790, 10, { flour: 0.06, butter: 0.035, chocolate: 0.015 }],
        ['Cocoa roll (kakaós csiga)', 'Pastries', 590, 12, { flour: 0.08, butter: 0.02, cocoa: 0.01, sugar: 0.02 }],
        ['Cottage cheese pastry', 'Pastries', 650, 9, { flour: 0.07, butter: 0.02, cottage: 0.05 }],
        ['Celebration cake', 'Cakes', 14900, 4, { flour: 0.4, butter: 0.2, eggs: 6, cream: 0.4, sugar: 0.3 }],
        ['Cake slice', 'Cakes', 1290, 8, { flour: 0.04, butter: 0.02, eggs: 0.6, cream: 0.04, sugar: 0.03 }],
        ['Coffee to go', 'Drinks', 690, 10, { beans: 0.018, milk: 0.1 }]
      ],
      ingredients: {
        flour: ['Flour (BL55)', 'kg', 300, 'dry'], butter: ['Butter (82%)', 'kg', 4200, 'dairy'], eggs: ['Eggs', 'pcs', 75, 'dairy'],
        sugar: ['Sugar', 'kg', 400, 'dry'], cocoa: ['Cocoa powder', 'kg', 5200, 'dry'], chocolate: ['Dark chocolate', 'kg', 6500, 'dry'],
        cottage: ['Cottage cheese (túró)', 'kg', 1900, 'dairy'], cream: ['Whipping cream', 'L', 1600, 'dairy'], yeast: ['Fresh yeast', 'kg', 1800, 'dry'],
        beans: ['Coffee beans', 'kg', 9500, 'coffee'], milk: ['Whole milk', 'L', 380, 'dairy'], boxes: ['Cake boxes', 'pcs', 90, 'packaging']
      },
      suppliers: { dry: 'Gyermelyi-style Mill Supply', dairy: 'Tiszta Dairy', coffee: 'Roast Lab Coffee', packaging: 'EcoPack Supplies' },
      roles: [['Head baker', 'Bakery', 1, 'monthly', 600000], ['Baker', 'Bakery', 3, 'hourly', 2500], ['Pastry chef', 'Bakery', 2, 'hourly', 2700], ['Shift supervisor', 'Shop', 1, 'monthly', 500000], ['Sales assistant', 'Shop', 3, 'hourly', 2100], ['Delivery driver', 'Logistics', 1, 'hourly', 2300]],
      invRole: 'Head baker',
      praise: ['The sourdough is incredible', 'Croissants as good as in Paris', 'Kind staff and quick service', 'Beautiful celebration cakes', 'The cocoa roll tastes like childhood'],
      complaints: ['Popular items sold out by noon', 'Queue on Saturday mornings', 'Cake order was ready late', 'Limited seating inside'],
      posts: ['Reel: 4 am bake in 20 seconds', 'Photo: sourdough crumb shot', 'Carousel: how we laminate croissants', 'Reel: cake decorating time-lapse', 'Photo: morning shop window', 'Reel: cocoa roll swirl', 'Carousel: weekend specials', 'Photo: the baking team']
    },
    fastfood: {
      label: 'Fast Food / Takeaway', icon: 'burger', base: 650000, foodCost: 0.3, guest: 'customers', hours: [10, 23],
      channels: { dine: 0.3, take: 0.32, deliv: 0.38 }, tables: 14, hero: 'patties', reservations: false,
      products: [
        ['Classic burger', 'Burgers', 2490, 16, { patties: 1, buns: 1, cheese: 1, lettuce: 0.02 }],
        ['Double cheeseburger', 'Burgers', 3290, 10, { patties: 2, buns: 1, cheese: 2 }],
        ['Crispy chicken burger', 'Burgers', 2690, 10, { chicken: 0.15, buns: 1, lettuce: 0.02 }],
        ['Fries', 'Sides', 990, 22, { fries: 0.15, oil: 0.02 }],
        ['Chicken nuggets (6)', 'Sides', 1490, 9, { nuggets: 0.12 }],
        ['Gyros wrap', 'Wraps', 2290, 9, { gyros: 0.15, tortillas: 1 }],
        ['Soft drink', 'Drinks', 690, 18, { syrup: 0.05, cups: 1 }],
        ['Milkshake', 'Drinks', 1290, 6, { icecream: 0.15, milk: 0.15 }]
      ],
      ingredients: {
        patties: ['Beef patties', 'pcs', 290, 'meat'], buns: ['Burger buns', 'pcs', 80, 'bakery'], cheese: ['Cheese slices', 'pcs', 35, 'dairy'],
        lettuce: ['Iceberg lettuce', 'kg', 700, 'veg'], chicken: ['Breaded chicken fillet', 'kg', 2600, 'meat'], fries: ['Frozen fries', 'kg', 650, 'frozen'],
        oil: ['Frying oil', 'L', 800, 'dry'], nuggets: ['Chicken nuggets', 'kg', 2400, 'frozen'], gyros: ['Gyros meat', 'kg', 3100, 'meat'],
        tortillas: ['Tortilla wraps', 'pcs', 70, 'bakery'], syrup: ['Soft drink syrup', 'L', 1800, 'drinks'], cups: ['Cups & lids', 'pcs', 25, 'packaging'],
        icecream: ['Soft-serve mix', 'L', 1200, 'dairy'], milk: ['Whole milk', 'L', 380, 'dairy']
      },
      suppliers: { meat: 'Alföld Meat Co.', bakery: 'Pékmester Bakery Supply', dairy: 'Tiszta Dairy', veg: 'Green Valley Produce', frozen: 'FrostLine Foods', dry: 'Metro-style Wholesale', drinks: 'FreshFizz Drinks', packaging: 'EcoPack Supplies' },
      roles: [['Shift manager', 'Management', 1, 'monthly', 520000], ['Grill cook', 'Kitchen', 3, 'hourly', 2400], ['Crew member', 'Kitchen', 4, 'hourly', 2100], ['Cashier', 'Front', 2, 'hourly', 2100], ['Delivery rider', 'Delivery', 3, 'hourly', 2200]],
      invRole: 'Shift manager',
      praise: ['Juicy burgers, fast service', 'Fries are always crispy in store', 'Good value for money', 'Friendly staff at the counter', 'Great late-night option'],
      complaints: ['Fries arrive cold with delivery', 'Delivery took over 50 minutes', 'Order missing a sauce', 'Tables not cleaned quickly at peak'],
      posts: ['Reel: the double cheese pull', 'Photo: burger and fries flat lay', 'Carousel: new wrap menu', 'Reel: grill sizzle ASMR', 'Photo: late-night neon', 'Reel: 60-second order to door', 'Carousel: combo deals', 'Photo: milkshake trio']
    },
    catering: {
      label: 'Catering', icon: 'tray', base: 1100000, foodCost: 0.34, guest: 'guests', hours: [8, 20],
      channels: { dine: 0, take: 0, deliv: 1 }, tables: 0, hero: 'chicken', reservations: true, events: true,
      products: [
        ['Buffet menu (per guest)', 'Event menus', 7900, 14, { chicken: 0.15, rice: 0.08, salad: 0.1, bread: 0.05 }],
        ['Finger food (per guest)', 'Event menus', 5400, 12, { salmon: 0.04, cheese: 0.05, bread: 0.06, veg: 0.08 }],
        ['Coffee break (per guest)', 'Corporate', 2900, 10, { beans: 0.02, pastries: 2 }],
        ['Wedding menu (per guest)', 'Event menus', 14900, 8, { beef: 0.18, chicken: 0.1, veg: 0.15, cream: 0.05 }],
        ['Vegetarian menu (per guest)', 'Event menus', 7400, 6, { veg: 0.3, rice: 0.1, cheese: 0.05 }],
        ['Dessert table (per guest)', 'Desserts', 2900, 9, { pastries: 2, cream: 0.04 }]
      ],
      ingredients: {
        chicken: ['Chicken breast', 'kg', 2200, 'meat'], beef: ['Beef tenderloin', 'kg', 9800, 'meat'], salmon: ['Smoked salmon', 'kg', 9500, 'fish'],
        rice: ['Basmati rice', 'kg', 900, 'dry'], salad: ['Mixed salad', 'kg', 1100, 'veg'], veg: ['Seasonal vegetables', 'kg', 750, 'veg'],
        cheese: ['Cheese selection', 'kg', 5200, 'dairy'], bread: ['Artisan bread', 'kg', 1300, 'bakery'], cream: ['Cooking cream', 'L', 1500, 'dairy'],
        beans: ['Coffee beans', 'kg', 9500, 'dry'], pastries: ['Mini pastries', 'pcs', 160, 'bakery'], tableware: ['Disposable tableware sets', 'pcs', 120, 'packaging']
      },
      suppliers: { meat: 'Alföld Meat Co.', fish: 'Adria Fish Trading', dry: 'Metro-style Wholesale', veg: 'Green Valley Produce', dairy: 'Tiszta Dairy', bakery: 'Pékmester Bakery Supply', packaging: 'EcoPack Supplies' },
      roles: [['Executive chef', 'Kitchen', 1, 'monthly', 820000], ['Event coordinator', 'Events', 1, 'monthly', 600000], ['Cook', 'Kitchen', 3, 'hourly', 2800], ['Kitchen assistant', 'Kitchen', 2, 'hourly', 2200], ['Event server', 'Events', 5, 'hourly', 2400], ['Driver', 'Logistics', 2, 'hourly', 2300]],
      invRole: 'Cook',
      praise: ['Our guests loved the buffet', 'Everything was on time and beautifully presented', 'Professional, friendly event staff', 'Great vegetarian options', 'The dessert table was a hit'],
      complaints: ['Setup started late', 'Not enough vegetarian portions', 'Coffee ran out during the break', 'Invoice took long to arrive'],
      posts: ['Reel: wedding setup time-lapse', 'Photo: finger food platter', 'Carousel: corporate lunch menu', 'Reel: behind the scenes at a gala', 'Photo: dessert table', 'Reel: from kitchen to venue', 'Carousel: client events this month', 'Photo: our event team']
    }
  },

  names: {
    hu: ['Bence Kovács', 'Anna Szabó', 'Dávid Tóth', 'Eszter Nagy', 'Máté Horváth', 'Réka Varga', 'Levente Kiss', 'Zsófia Molnár', 'Ádám Farkas', 'Lilla Balogh', 'Gergő Papp', 'Dóra Takács', 'Balázs Juhász', 'Petra Lakatos', 'Tamás Mészáros', 'Noémi Oláh', 'Kristóf Simon', 'Vivien Rácz', 'Márk Fekete', 'Boglárka Szilágyi', 'Áron Török', 'Fanni Fehér', 'Zoltán Balázs', 'Kitti Gál', 'Patrik Kis', 'Nóra Szűcs', 'Dániel Kocsis', 'Hanna Orsós', 'Milán Pintér', 'Luca Fodor'],
    intl: ['Liam Becker', 'Sofia Rossi', 'Noah Müller', 'Emma Novak', 'Lucas Martin', 'Mia Horvat', 'Leo Schmidt', 'Ella Kowalski', 'Adam Fischer', 'Zoe Laurent', 'Daniel Weber', 'Nora Jensen', 'Omar Haddad', 'Lea Wagner', 'Elias Popescu', 'Hana Ali', 'Jonas Meyer', 'Sara Costa', 'Mateo Garcia', 'Amira Saleh', 'Felix Wolf', 'Clara Dubois', 'Victor Silva', 'Ida Lindqvist', 'Hugo Moreau', 'Yasmin Karim', 'Theo Bauer', 'Alma Petrov', 'Ivan Marek', 'Lina Hoffmann']
  }
};
