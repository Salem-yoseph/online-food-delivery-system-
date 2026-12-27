import express from 'express';

/**
 * Restaurant and menu query routes.
 * @param {{ db: import('better-sqlite3').Database }} deps
 */
export function createRestaurantsRouter({ db }) {
  const router = express.Router();

  const findRestaurantById = db.prepare(`
    SELECT id, name, cuisine, rating, delivery_time, image_url, address, is_featured
    FROM restaurants
    WHERE id = ?
  `);

  const findMenuByRestaurant = db.prepare(`
    SELECT id, restaurant_id, name, description, price, category, image_url, is_available
    FROM menu_items
    WHERE restaurant_id = ?
    ORDER BY category ASC, id ASC
  `);

  const listCuisinesStmt = db.prepare(`
    SELECT DISTINCT cuisine FROM restaurants ORDER BY cuisine ASC
  `);

  router.get('/', (req, res, next) => {
    try {
      const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
      const cuisine = typeof req.query.cuisine === 'string' ? req.query.cuisine.trim() : '';
      const featured = req.query.featured;
      const sort = typeof req.query.sort === 'string' ? req.query.sort : 'featured';

      const conditions = [];
      const params = [];

      if (cuisine && cuisine.toLowerCase() !== 'all') {
        conditions.push(`(
          LOWER(r.cuisine) = LOWER(?)
          OR EXISTS (
            SELECT 1 FROM menu_items m
            WHERE m.restaurant_id = r.id
              AND LOWER(m.category) = LOWER(?)
          )
        )`);
        params.push(cuisine, cuisine);
      }

      if (featured === '1' || featured === 'true') {
        conditions.push('r.is_featured = 1');
      }

      if (search) {
        conditions.push(`(
          LOWER(r.name) LIKE ?
          OR LOWER(r.cuisine) LIKE ?
          OR LOWER(r.address) LIKE ?
          OR EXISTS (
            SELECT 1 FROM menu_items m
            WHERE m.restaurant_id = r.id
              AND (LOWER(m.name) LIKE ? OR LOWER(m.description) LIKE ?)
          )
        )`);
        const like = `%${search}%`;
        params.push(like, like, like, like, like);
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      let orderBy = 'ORDER BY r.is_featured DESC, r.rating DESC, r.id ASC';
      if (sort === 'rating') {
        orderBy = 'ORDER BY r.rating DESC, r.id ASC';
      } else if (sort === 'name') {
        orderBy = 'ORDER BY r.name ASC';
      }

      const sql = `
        SELECT r.id, r.name, r.cuisine, r.rating, r.delivery_time, r.image_url, r.address, r.is_featured,
               (SELECT COUNT(*) FROM menu_items m WHERE m.restaurant_id = r.id AND m.is_available = 1) AS item_count
        FROM restaurants r
        ${whereClause}
        ${orderBy}
      `;

      const restaurants = db.prepare(sql).all(...params);
      const cuisines = listCuisinesStmt.all().map((row) => row.cuisine);

      return res.json({
        restaurants,
        cuisines,
      });
    } catch (err) {
      return next(err);
    }
  });

  router.get('/:id', (req, res, next) => {
    try {
      const restaurantId = Number.parseInt(req.params.id, 10);
      if (!Number.isInteger(restaurantId) || restaurantId <= 0) {
        return res.status(400).json({ error: 'Invalid restaurant ID.' });
      }

      const restaurant = findRestaurantById.get(restaurantId);
      if (!restaurant) {
        return res.status(404).json({ error: 'Restaurant not found.' });
      }

      const menuItems = findMenuByRestaurant.all(restaurantId);
      return res.json({
        restaurant,
        menuItems,
      });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
