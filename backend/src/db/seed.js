import bcrypt from 'bcryptjs';

const RESTAURANTS_SEED = [
  {
    name: 'Ember & Brioche Burger Co.',
    cuisine: 'Burgers',
    rating: 4.8,
    delivery_time: '20-30 min',
    image_url: 'https://www.themealdb.com/images/media/meals/44bzep1761848278.jpg',
    address: '412 Market Street, Downtown',
    is_featured: 1,
    menu: [
      {
        name: 'Classic Double Smash Burger',
        description: 'Two seared beef patties, aged cheddar, caramelized onions, house pickles, and smoky sauce on toasted brioche.',
        price: 14.5,
        category: 'Burgers',
        image_url: 'https://www.themealdb.com/images/media/meals/44bzep1761848278.jpg',
        is_available: 1,
      },
      {
        name: 'Mediterranean Lamb Tzatziki Burger',
        description: 'Chargrilled spiced lamb patty, cool cucumber tzatziki, crisp lettuce, and vine-ripened tomato.',
        price: 15.95,
        category: 'Burgers',
        image_url: 'https://www.themealdb.com/images/media/meals/k420tj1585565244.jpg',
        is_available: 1,
      },
      {
        name: 'Charred Herb Kofta Burger',
        description: 'Wood-grilled herb beef kofta, roasted garlic aioli, and pickled red onion on warm flatbread.',
        price: 13.75,
        category: 'Burgers',
        image_url: 'https://www.themealdb.com/images/media/meals/lgmnff1763789847.jpg',
        is_available: 1,
      },
      {
        name: 'Peppercorn Steak Diane Skillet',
        description: 'Seared sirloin medallions finished in brandy mushroom cream sauce with blistered green beans.',
        price: 21.0,
        category: 'Mains',
        image_url: 'https://www.themealdb.com/images/media/meals/vussxq1511882648.jpg',
        is_available: 1,
      },
      {
        name: 'Warm Chocolate Raspberry Brownie',
        description: 'Fudgy dark chocolate brownie swirled with tart raspberry compote.',
        price: 7.25,
        category: 'Desserts',
        image_url: 'https://www.themealdb.com/images/media/meals/yypvst1511386427.jpg',
        is_available: 1,
      },
    ],
  },
  {
    name: 'Napoli Hearth Pizzeria',
    cuisine: 'Pizza',
    rating: 4.9,
    delivery_time: '25-35 min',
    image_url: 'https://www.themealdb.com/images/media/meals/x0lk931587671540.jpg',
    address: '88 Little Italy Ave, Midtown',
    is_featured: 1,
    menu: [
      {
        name: 'Margherita Classica Wood-Fired',
        description: 'San Marzano tomatoes, fior di latte mozzarella, fresh sweet basil, and cold-pressed olive oil.',
        price: 16.0,
        category: 'Pizzas',
        image_url: 'https://www.themealdb.com/images/media/meals/x0lk931587671540.jpg',
        is_available: 1,
      },
      {
        name: 'Artisan Matambre Crust Pizza',
        description: 'Slow-roasted savory beef, blistered cherry tomatoes, melted provolone, and oregano.',
        price: 19.5,
        category: 'Pizzas',
        image_url: 'https://www.themealdb.com/images/media/meals/wf49qs1763075222.jpg',
        is_available: 1,
      },
      {
        name: 'Golden Cassava Crisp Flatbread',
        description: 'Gluten-friendly crisp cassava crust topped with roasted peppers, basil pesto, and mozzarella.',
        price: 15.25,
        category: 'Pizzas',
        image_url: 'https://www.themealdb.com/images/media/meals/lrfdwz1764438393.jpg',
        is_available: 1,
      },
      {
        name: 'Shopska Village Garden Salad',
        description: 'Crisp cucumbers, heirloom tomatoes, sweet peppers, and aged crumbled feta.',
        price: 9.5,
        category: 'Salads',
        image_url: 'https://www.themealdb.com/images/media/meals/bqx8mc1782684286.jpg',
        is_available: 1,
      },
      {
        name: 'Molten Chocolate Soufflé',
        description: 'Light baked dark chocolate soufflé dusted with confectioners sugar.',
        price: 8.5,
        category: 'Desserts',
        image_url: 'https://www.themealdb.com/images/media/meals/twspvx1511784937.jpg',
        is_available: 1,
      },
    ],
  },
  {
    name: 'Kuro & Nori Sushi House',
    cuisine: 'Japanese',
    rating: 4.7,
    delivery_time: '25-40 min',
    image_url: 'https://www.themealdb.com/images/media/meals/g046bb1663960946.jpg',
    address: '219 Cherry Blossom Way, Harbor District',
    is_featured: 1,
    menu: [
      {
        name: 'Chef Omakase Sushi Box',
        description: '12-piece assortment of nigiri and maki rolls with pickled ginger, wasabi, and aged soy.',
        price: 24.0,
        category: 'Sushi',
        image_url: 'https://www.themealdb.com/images/media/meals/g046bb1663960946.jpg',
        is_available: 1,
      },
      {
        name: 'Honey Teriyaki Glazed Salmon',
        description: 'Pan-seared wild salmon glazed in sesame honey teriyaki over steamed jasmine rice.',
        price: 18.75,
        category: 'Mains',
        image_url: 'https://www.themealdb.com/images/media/meals/xxyupu1468262513.jpg',
        is_available: 1,
      },
      {
        name: 'Miso Salmon Noodle Soup',
        description: 'Rich dashi broth, wheat noodles, poached salmon fillet, scallions, and soft-boiled egg.',
        price: 16.5,
        category: 'Noodles & Soups',
        image_url: 'https://www.themealdb.com/images/media/meals/ikizdm1763760862.jpg',
        is_available: 1,
      },
      {
        name: 'Chilled Salmon Noodle Wraps',
        description: 'Delicate rice paper wraps filled with flaked salmon, vermicelli, herbs, and citrus dip.',
        price: 12.5,
        category: 'Starters',
        image_url: 'https://www.themealdb.com/images/media/meals/prrirc1763781360.jpg',
        is_available: 1,
      },
      {
        name: 'Teriyaki Chicken Rice Bowl',
        description: 'Tender roasted chicken thighs glazed in savory teriyaki with crisp garden greens.',
        price: 15.25,
        category: 'Mains',
        image_url: 'https://www.themealdb.com/images/media/meals/wvpsxx1468256321.jpg',
        is_available: 1,
      },
    ],
  },
  {
    name: 'Trattoria Bella Notte',
    cuisine: 'Italian',
    rating: 4.6,
    delivery_time: '30-40 min',
    image_url: 'https://www.themealdb.com/images/media/meals/rvxxuy1468312893.jpg',
    address: '54 Cobblestone Plaza, West End',
    is_featured: 0,
    menu: [
      {
        name: 'Roasted Vegetable Herb Lasagna',
        description: 'Layered pasta sheets with slow-simmered marinara, roasted zucchini, spinach, and velvety béchamel.',
        price: 17.5,
        category: 'Pasta & Bakes',
        image_url: 'https://www.themealdb.com/images/media/meals/rvxxuy1468312893.jpg',
        is_available: 1,
      },
      {
        name: 'Salmon & Prawn Saffron Risotto',
        description: 'Creamy Carnaroli rice simmered with wild salmon, tiger prawns, white wine, and lemon zest.',
        price: 22.5,
        category: 'Mains',
        image_url: 'https://www.themealdb.com/images/media/meals/xxrxux1503070723.jpg',
        is_available: 1,
      },
      {
        name: 'Mediterranean Fusilli Pasta Salad',
        description: 'Al dente pasta tossed with Kalamata olives, sun-dried tomatoes, basil, and oregano vinaigrette.',
        price: 13.0,
        category: 'Salads',
        image_url: 'https://www.themealdb.com/images/media/meals/wvqpwt1468339226.jpg',
        is_available: 1,
      },
      {
        name: 'Toasted Lasagna Panini',
        description: 'Crisp artisan sourdough pressed with meat ragu, melted mozzarella, and basil.',
        price: 12.75,
        category: 'Mains',
        image_url: 'https://www.themealdb.com/images/media/meals/xr0n4r1576788363.jpg',
        is_available: 1,
      },
      {
        name: 'Classic New York Cheesecake',
        description: 'Velvety vanilla bean cheesecake on a buttery graham crust with berry coulis.',
        price: 8.75,
        category: 'Desserts',
        image_url: 'https://www.themealdb.com/images/media/meals/swttys1511385853.jpg',
        is_available: 1,
      },
    ],
  },
  {
    name: 'Saffron & Lime Kitchen',
    cuisine: 'Thai & Asian',
    rating: 4.8,
    delivery_time: '20-30 min',
    image_url: 'https://www.themealdb.com/images/media/meals/sstssx1487349585.jpg',
    address: '305 Lantern Alley, Eastside',
    is_featured: 1,
    menu: [
      {
        name: 'Bangkok Green Chicken Curry',
        description: 'Aromatic green chili coconut curry with tender chicken, Thai basil, bamboo shoots, and jasmine rice.',
        price: 16.5,
        category: 'Curries',
        image_url: 'https://www.themealdb.com/images/media/meals/sstssx1487349585.jpg',
        is_available: 1,
      },
      {
        name: 'Coconut Tiger Prawn Curry',
        description: 'Succulent prawns simmered in kaffir lime and lemongrass coconut sauce.',
        price: 19.25,
        category: 'Curries',
        image_url: 'https://www.themealdb.com/images/media/meals/qqlwv91763501559.jpg',
        is_available: 1,
      },
      {
        name: 'Slow-Simmered Hanoi Beef Pho',
        description: '24-hour star anise beef broth, flat rice noodles, shaved ribeye, Thai basil, and lime.',
        price: 15.95,
        category: 'Noodles & Soups',
        image_url: 'https://www.themealdb.com/images/media/meals/pbzcrx1763765096.jpg',
        is_available: 1,
      },
      {
        name: 'Wok-Tossed Chicken Fried Rice',
        description: 'Smoky jasmine rice stir-fried with marinated chicken, egg, scallions, and toasted sesame.',
        price: 13.5,
        category: 'Rice & Bowls',
        image_url: 'https://www.themealdb.com/images/media/meals/wuyd2h1765655837.jpg',
        is_available: 1,
      },
      {
        name: 'Spicy Green Papaya Salad',
        description: 'Shredded green papaya tossed with crushed peanuts, cherry tomatoes, chili, and tangy lime dressing.',
        price: 10.5,
        category: 'Salads',
        image_url: 'https://www.themealdb.com/images/media/meals/7ytdtz1784833420.jpg',
        is_available: 1,
      },
    ],
  },
  {
    name: 'Sol & Masa Cantina',
    cuisine: 'Mexican',
    rating: 4.7,
    delivery_time: '15-25 min',
    image_url: 'https://www.themealdb.com/images/media/meals/uvuyxu1503067369.jpg',
    address: '142 Sunset Blvd, South Quarter',
    is_featured: 0,
    menu: [
      {
        name: 'Cajun Spiced Baja Fish Tacos',
        description: 'Three warm corn tortillas with blackened white fish, lime crema, and crunchy cabbage slaw.',
        price: 14.75,
        category: 'Tacos',
        image_url: 'https://www.themealdb.com/images/media/meals/uvuyxu1503067369.jpg',
        is_available: 1,
      },
      {
        name: 'Chipotle Pulled Chicken Tacos',
        description: 'Slow-braised spiced chicken tacos topped with queso fresco, pickled jalapenos, and cilantro.',
        price: 13.95,
        category: 'Tacos',
        image_url: 'https://www.themealdb.com/images/media/meals/ypxvwv1505333929.jpg',
        is_available: 1,
      },
      {
        name: 'Crispy Plantain & Breadfruit Tacos',
        description: 'Roasted spiced breadfruit, avocado salsa verde, and toasted pepitas (Plant-based).',
        price: 12.95,
        category: 'Tacos',
        image_url: 'https://www.themealdb.com/images/media/meals/dk70uv1784670127.jpg',
        is_available: 1,
      },
      {
        name: 'Cantina Rice & Black Bean Bowl',
        description: 'Cilantro lime rice, slow-cooked black beans, sweet corn, pico de gallo, and guacamole.',
        price: 11.75,
        category: 'Bowls',
        image_url: 'https://www.themealdb.com/images/media/meals/j8c1d51782772399.jpg',
        is_available: 1,
      },
      {
        name: 'Hot Chocolate Fudge Cake',
        description: 'Rich double-layer cocoa cake poured with warm spiced dark chocolate fudge.',
        price: 7.95,
        category: 'Desserts',
        image_url: 'https://www.themealdb.com/images/media/meals/xrysxr1483568462.jpg',
        is_available: 1,
      },
    ],
  },
];

/**
 * Populate initial restaurants, menu items, and a demo customer account if empty.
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
    const demoPasswordHash = bcrypt.hashSync('QuickBite123!', 10);
    db.prepare(`
      INSERT INTO users (name, email, password_hash, role, address, phone)
      VALUES (?, ?, ?, 'customer', ?, ?)
    `).run(
      'Alex Morgan',
      'demo@quickbite.app',
      demoPasswordHash,
      '742 Evergreen Terrace, Apt 4B',
      '+1 (555) 234-5678'
    );
  }
}
