import bcrypt from 'bcryptjs';

const RESTAURANTS_SEED = [
  {
    name: 'Yod Abyssinia Traditional',
    cuisine: 'Traditional',
    rating: 4.9,
    delivery_time: '25-35 min',
    image_url: 'https://www.themealdb.com/images/media/meals/wyxwsp1486979827.jpg',
    address: 'Bole Medhanialem, Addis Ababa',
    is_featured: 1,
    menu: [
      {
        name: 'Beyaynetu',
        description: 'Colorful fasting platter of misir wat, kik alicha, gomen, and spiced shiro served over fresh teff injera.',
        price: 420,
        category: 'Fasting (Tsom)',
        image_url: 'https://www.themealdb.com/images/media/meals/wuxrtu1483564410.jpg',
        is_available: 1,
      },
      {
        name: 'Doro Wat',
        description: 'Slow-simmered berbere chicken stew with caramelized red onions, spiced niter kibbeh, and boiled egg.',
        price: 590,
        category: 'Traditional',
        image_url: 'https://www.themealdb.com/images/media/meals/wyxwsp1486979827.jpg',
        is_available: 1,
      },
      {
        name: 'Kitfo',
        description: 'Finely minced prime beef warmed in mitmita and herbed butter, served with ayib cheese and gomen.',
        price: 640,
        category: 'Traditional',
        image_url: 'https://www.themealdb.com/images/media/meals/vvstvq1487342592.jpg',
        is_available: 1,
      },
      {
        name: 'Shiro Tegabino',
        description: 'Bubbling clay-pot roasted chickpea stew seasoned with garlic, ginger, and berbere on injera.',
        price: 340,
        category: 'Fasting (Tsom)',
        image_url: 'https://www.themealdb.com/images/media/meals/lvn2d51598732465.jpg',
        is_available: 1,
      },
    ],
  },
  {
    name: 'Kategna Ethiopian Kitchen',
    cuisine: 'Tibs & Grill',
    rating: 4.8,
    delivery_time: '20-30 min',
    image_url: 'https://www.themealdb.com/images/media/meals/yuwtuu1511295751.jpg',
    address: 'Bole Medhanialem, Addis Ababa',
    is_featured: 1,
    menu: [
      {
        name: 'Tibs',
        description: 'Sizzling pan-seared beef cubes tossed with rosemary, jalapenos, red onions, and awaze.',
        price: 580,
        category: 'Tibs & Grill',
        image_url: 'https://www.themealdb.com/images/media/meals/pkopc31683207947.jpg',
        is_available: 1,
      },
      {
        name: 'Firfir',
        description: 'Torn teff injera folded into rich berbere and spiced butter sauce with tender beef strips.',
        price: 410,
        category: 'Traditional',
        image_url: 'https://www.themealdb.com/images/media/meals/g373701551450225.jpg',
        is_available: 1,
      },
      {
        name: 'Gomen Besiga',
        description: 'Braised Ethiopian collard greens cooked slowly with succulent beef and aromatic garlic.',
        price: 490,
        category: 'Tibs & Grill',
        image_url: 'https://www.themealdb.com/images/media/meals/yuwtuu1511295751.jpg',
        is_available: 1,
      },
      {
        name: 'Dulet',
        description: 'Traditional Gurage spiced sauteed lamb tripe, liver, and lean beef with mitmita and green chili.',
        price: 460,
        category: 'Traditional',
        image_url: 'https://www.themealdb.com/images/media/meals/8xuvhj1763794991.jpg',
        is_available: 1,
      },
    ],
  },
  {
    name: '2000 Habesha Cultural',
    cuisine: 'Traditional',
    rating: 4.9,
    delivery_time: '30-40 min',
    image_url: 'https://www.themealdb.com/images/media/meals/xrttsx1487339558.jpg',
    address: 'Bole Atlas, Addis Ababa',
    is_featured: 1,
    menu: [
      {
        name: 'Special Agelgil',
        description: 'Sharing feast featuring Doro Wat, Key Wat, Alicha Siga, Kitfo, Ayib, and fresh teff injera.',
        price: 920,
        category: 'Traditional',
        image_url: 'https://www.themealdb.com/images/media/meals/xrttsx1487339558.jpg',
        is_available: 1,
      },
      {
        name: 'Mahberawi',
        description: 'Mixed celebration combo of Tibs, Kitfo, Doro Wat, and Gomen served family-style.',
        price: 850,
        category: 'Traditional',
        image_url: 'https://www.themealdb.com/images/media/meals/1nalo51765188375.jpg',
        is_available: 1,
      },
      {
        name: 'Tere Siga',
        description: 'Freshly sliced prime beef served with house awaze dip, mitmita, and fermented injera.',
        price: 680,
        category: 'Tibs & Grill',
        image_url: 'https://www.themealdb.com/images/media/meals/kgfh3q1763075438.jpg',
        is_available: 1,
      },
      {
        name: 'Injera',
        description: 'Bundle of four warm, tangy 100% highland teff injera flatbreads.',
        price: 140,
        category: 'Fasting (Tsom)',
        image_url: 'https://www.themealdb.com/images/media/meals/54xzk31760524666.jpg',
        is_available: 1,
      },
    ],
  },
  {
    name: 'Tomoca & Bakery',
    cuisine: 'Coffee & Bakery',
    rating: 4.8,
    delivery_time: '15-25 min',
    image_url: 'https://coffee.alexflipnote.dev/ZpXLLi0mMIk_coffee.jpg',
    address: 'Piassa, Churchill Ave, Addis Ababa',
    is_featured: 1,
    menu: [
      {
        name: 'Macchiato',
        description: 'Iconic Addis Ababa layered espresso pulled from dark-roasted Arabica beans with steamed foam.',
        price: 95,
        category: 'Coffee & Bakery',
        image_url: 'https://coffee.alexflipnote.dev/ZpXLLi0mMIk_coffee.jpg',
        is_available: 1,
      },
      {
        name: 'Ethiopian Bunna',
        description: 'Aromatic single-origin Yirgacheffe black coffee brewed traditional jebena style.',
        price: 85,
        category: 'Coffee & Bakery',
        image_url: 'https://coffee.alexflipnote.dev/xtqFHS1dumc_coffee.jpg',
        is_available: 1,
      },
      {
        name: 'Ambasha',
        description: 'Sweet cardamom-scented Ethiopian celebration flatbread with decorative scored crust.',
        price: 160,
        category: 'Fasting (Tsom)',
        image_url: 'https://www.themealdb.com/images/media/meals/lmc6r51764365554.jpg',
        is_available: 1,
      },
      {
        name: 'Sambusa',
        description: 'Crisp golden pastry triangles stuffed with spiced green lentils, jalapeño, and herbs (3 pcs).',
        price: 180,
        category: 'Fasting (Tsom)',
        image_url: 'https://www.themealdb.com/images/media/meals/u5e9qq1763795441.jpg',
        is_available: 1,
      },
    ],
  },
  {
    name: 'Bole Burger & Pizza',
    cuisine: 'Fast Food',
    rating: 4.6,
    delivery_time: '20-35 min',
    image_url: 'https://www.themealdb.com/images/media/meals/44bzep1761848278.jpg',
    address: 'Bole, Cameroon St, Addis Ababa',
    is_featured: 0,
    menu: [
      {
        name: 'Special Beef Burger',
        description: 'Double grilled local beef patty, melted gouda, fried egg, caramelized onion, and house sauce.',
        price: 480,
        category: 'Fast Food',
        image_url: 'https://www.themealdb.com/images/media/meals/44bzep1761848278.jpg',
        is_available: 1,
      },
      {
        name: 'Addis Pizza',
        description: 'Stone-baked crust topped with spiced beef tibs, bell peppers, red onions, and mozzarella.',
        price: 620,
        category: 'Fast Food',
        image_url: 'https://www.themealdb.com/images/media/meals/wf49qs1763075222.jpg',
        is_available: 1,
      },
      {
        name: 'Crispy Fries',
        description: 'Hand-cut golden fries dusted with mild berbere sea salt and served with garlic dip.',
        price: 210,
        category: 'Fast Food',
        image_url: 'https://www.themealdb.com/images/media/meals/j223gc1784579841.jpg',
        is_available: 1,
      },
    ],
  },
  {
    name: 'Addis Juice & Smoothie Bar',
    cuisine: 'Juices',
    rating: 4.7,
    delivery_time: '15-25 min',
    image_url: 'https://www.themealdb.com/images/media/meals/pjbaq11784731571.jpg',
    address: 'Kazanchis, Tito St, Addis Ababa',
    is_featured: 0,
    menu: [
      {
        name: 'Spris (Avocado/Mango/Papaya)',
        description: 'Signature Addis Ababa three-layer tropical puree of fresh avocado, mango, and papaya with lime.',
        price: 240,
        category: 'Fasting (Tsom)',
        image_url: 'https://www.themealdb.com/images/media/meals/pjbaq11784731571.jpg',
        is_available: 1,
      },
      {
        name: 'Fresh Mango Juice',
        description: '100% cold-pressed Arba Minch ripe mango nectar served chilled with a hint of lemon.',
        price: 210,
        category: 'Juices',
        image_url: 'https://www.themealdb.com/images/media/meals/8hx4fi1780087744.jpg',
        is_available: 1,
      },
      {
        name: 'Tropical Papaya Blend',
        description: 'Velvety blended Rift Valley papaya and citrus smoothie with wildflower honey.',
        price: 220,
        category: 'Juices',
        image_url: 'https://www.themealdb.com/images/media/meals/ukeksq1784395551.jpg',
        is_available: 1,
      },
    ],
  },
];

/**
 * Populate initial Addis Ababa restaurants, Ethiopian menus, and a demo customer account if empty.
 * @param {import('better-sqlite3').Database} db
 */
export function seedDatabaseIfEmpty(db) {
  const { count: restaurantCount } = db
    .prepare('SELECT COUNT(*) AS count FROM restaurants')
    .get();

  if (restaurantCount === 0) {
    const insertRestaurant = db.prepare(`
      INSERT INTO restaurants (name, cuisine, rating, delivery_time, image_url, address, is_featured)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const insertMenuItem = db.prepare(`
      INSERT INTO menu_items (restaurant_id, name, description, price, category, image_url, is_available)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const runSeed = db.transaction(() => {
      for (const restaurant of RESTAURANTS_SEED) {
        const res = insertRestaurant.run(
          restaurant.name,
          restaurant.cuisine,
          restaurant.rating,
          restaurant.delivery_time,
          restaurant.image_url,
          restaurant.address,
          restaurant.is_featured
        );
        const restaurantId = Number(res.lastInsertRowid);
        for (const item of restaurant.menu) {
          insertMenuItem.run(
            restaurantId,
            item.name,
            item.description,
            item.price,
            item.category,
            item.image_url,
            item.is_available
          );
        }
      }
    });

    runSeed();
  }

  const { count: userCount } = db
    .prepare('SELECT COUNT(*) AS count FROM users')
    .get();

  if (userCount === 0) {
    const demoPasswordHash = bcrypt.hashSync('Gebeta123!', 10);
    db.prepare(`
      INSERT INTO users (name, email, password_hash, role, address, phone)
      VALUES (?, ?, ?, 'customer', ?, ?)
    `).run(
      'Selamawit Tadesse',
      'selam@gebeta.et',
      demoPasswordHash,
      'Kazanchis, Woreda 08, Near ECA, Addis Ababa',
      '+251 91 123 4567'
    );
  }
}
