import express from 'express';
import { calculateOrderTotals } from '../utils/pricing.js';
import {
  ORDER_STATUSES,
  PAYMENT_METHODS,
  validateNonEmptyString,
  validatePositiveInt,
} from '../utils/validators.js';

const STATUS_TRANSITIONS = {
  Pending: ['Preparing', 'Cancelled'],
  Preparing: ['Out for Delivery'],
  'Out for Delivery': ['Delivered'],
  Delivered: [],
  Cancelled: [],
};

/**
 * Authenticated order management routes.
 * Server calculates all item prices, subtotals, delivery fees, and totals strictly from SQLite.
 * @param {{ db: import('better-sqlite3').Database, requireAuth: Function }} deps
 */
export function createOrdersRouter({ db, requireAuth }) {
  const router = express.Router();

  router.use(requireAuth);

  const findRestaurantById = db.prepare('SELECT id, name, image_url, cuisine, delivery_time FROM restaurants WHERE id = ?');
  const findOrderById = db.prepare(`
    SELECT o.id, o.user_id, o.restaurant_id, o.status, o.subtotal, o.delivery_fee, o.total,
           o.delivery_address, o.phone, o.payment_method, o.created_at,
           r.name AS restaurant_name, r.image_url AS restaurant_image, r.cuisine AS restaurant_cuisine,
           r.delivery_time AS restaurant_delivery_time, r.address AS restaurant_address
    FROM orders o
    JOIN restaurants r ON r.id = o.restaurant_id
    WHERE o.id = ?
  `);

  const findUserOrders = db.prepare(`
    SELECT o.id, o.user_id, o.restaurant_id, o.status, o.subtotal, o.delivery_fee, o.total,
           o.delivery_address, o.phone, o.payment_method, o.created_at,
           r.name AS restaurant_name, r.image_url AS restaurant_image, r.cuisine AS restaurant_cuisine,
           r.delivery_time AS restaurant_delivery_time, r.address AS restaurant_address
    FROM orders o
    JOIN restaurants r ON r.id = o.restaurant_id
    WHERE o.user_id = ?
    ORDER BY datetime(o.created_at) DESC, o.id DESC
  `);

  const findOrderItems = db.prepare(`
    SELECT id, order_id, menu_item_id, name, unit_price, quantity
    FROM order_items
    WHERE order_id = ?
    ORDER BY id ASC
  `);

  const insertOrderStmt = db.prepare(`
    INSERT INTO orders (user_id, restaurant_id, status, subtotal, delivery_fee, total, delivery_address, phone, payment_method)
    VALUES (?, ?, 'Pending', ?, ?, ?, ?, ?, ?)
  `);

  const insertOrderItemStmt = db.prepare(`
    INSERT INTO order_items (order_id, menu_item_id, name, unit_price, quantity)
    VALUES (?, ?, ?, ?, ?)
  `);

  const updateOrderStatusStmt = db.prepare('UPDATE orders SET status = ? WHERE id = ?');

  function hydrateOrder(order) {
    if (!order) return null;
    return {
      ...order,
      items: findOrderItems.all(order.id),
    };
  }

  router.get('/', (req, res, next) => {
    try {
      const orders = findUserOrders.all(req.user.id).map(hydrateOrder);
      return res.json({ orders });
    } catch (err) {
      return next(err);
    }
  });

  router.get('/:id', (req, res, next) => {
    try {
      const orderId = Number.parseInt(req.params.id, 10);
      if (!Number.isInteger(orderId) || orderId <= 0) {
        return res.status(400).json({ error: 'Invalid order ID.' });
      }

      const order = findOrderById.get(orderId);
      if (!order) {
        return res.status(404).json({ error: 'Order not found.' });
      }

      if (order.user_id !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'You do not have permission to view this order.' });
      }

      return res.json({ order: hydrateOrder(order) });
    } catch (err) {
      return next(err);
    }
  });

  router.post('/', (req, res, next) => {
    try {
      const {
        restaurant_id: rawRestaurantId,
        items,
        delivery_address,
        phone,
        payment_method,
      } = req.body ?? {};

      const restaurantId = Number(rawRestaurantId);
      if (!validatePositiveInt(restaurantId)) {
        return res.status(400).json({ error: 'A valid restaurant_id is required.' });
      }

      const restaurant = findRestaurantById.get(restaurantId);
      if (!restaurant) {
        return res.status(404).json({ error: 'Selected restaurant does not exist.' });
      }

      if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: 'Order must include at least one item.' });
      }

      if (!validateNonEmptyString(delivery_address, 5, 300)) {
        return res.status(400).json({ error: 'A valid delivery address (at least 5 characters) is required.' });
      }

      if (!validateNonEmptyString(phone, 6, 40)) {
        return res.status(400).json({ error: 'A valid contact phone number is required.' });
      }

      if (typeof payment_method !== 'string' || !PAYMENT_METHODS.includes(payment_method)) {
        return res.status(400).json({
          error: `Payment method must be one of: ${PAYMENT_METHODS.join(', ')}.`,
        });
      }

      // Deduplicate and sum quantities per menu_item_id
      const aggregatedItems = new Map();
      for (const entry of items) {
        const menuItemId = Number(entry?.menu_item_id);
        const quantity = Number(entry?.quantity);
        if (!validatePositiveInt(menuItemId) || !validatePositiveInt(quantity) || quantity > 50) {
          return res.status(400).json({
            error: 'Each item must have a valid menu_item_id and an integer quantity between 1 and 50.',
          });
        }
        aggregatedItems.set(menuItemId, (aggregatedItems.get(menuItemId) || 0) + quantity);
      }

      const itemIds = [...aggregatedItems.keys()];
      const placeholders = itemIds.map(() => '?').join(', ');
      const dbMenuItems = db
        .prepare(
          `SELECT id, restaurant_id, name, price, is_available
           FROM menu_items
           WHERE id IN (${placeholders})`
        )
        .all(...itemIds);

      if (dbMenuItems.length !== itemIds.length) {
        return res.status(400).json({ error: 'One or more ordered menu items do not exist.' });
      }

      const resolvedItems = [];
      let rawSubtotal = 0;

      for (const menuItem of dbMenuItems) {
        if (menuItem.restaurant_id !== restaurantId) {
          return res.status(400).json({
            error: `Item "${menuItem.name}" does not belong to the selected restaurant.`,
          });
        }
        if (menuItem.is_available !== 1) {
          return res.status(400).json({
            error: `Item "${menuItem.name}" is currently unavailable.`,
          });
        }

        const quantity = aggregatedItems.get(menuItem.id);
        rawSubtotal += menuItem.price * quantity;
        resolvedItems.push({
          menu_item_id: menuItem.id,
          name: menuItem.name,
          unit_price: menuItem.price,
          quantity,
        });
      }

      // Server-authoritative pricing: ignore any client-supplied totals/prices
      const { subtotal, deliveryFee, total } = calculateOrderTotals(rawSubtotal);

      const createOrderTransaction = db.transaction(() => {
        const orderInsert = insertOrderStmt.run(
          req.user.id,
          restaurantId,
          subtotal,
          deliveryFee,
          total,
          delivery_address.trim(),
          phone.trim(),
          payment_method
        );
        const orderId = Number(orderInsert.lastInsertRowid);

        for (const item of resolvedItems) {
          insertOrderItemStmt.run(
            orderId,
            item.menu_item_id,
            item.name,
            item.unit_price,
            item.quantity
          );
        }

        return orderId;
      });

      const createdOrderId = createOrderTransaction();
      const createdOrder = hydrateOrder(findOrderById.get(createdOrderId));

      return res.status(201).json({ order: createdOrder });
    } catch (err) {
      return next(err);
    }
  });

  router.patch('/:id/status', (req, res, next) => {
    try {
      const orderId = Number.parseInt(req.params.id, 10);
      if (!Number.isInteger(orderId) || orderId <= 0) {
        return res.status(400).json({ error: 'Invalid order ID.' });
      }

      const { status } = req.body ?? {};
      if (typeof status !== 'string' || !ORDER_STATUSES.includes(status)) {
        return res.status(400).json({
          error: `Invalid status. Allowed values: ${ORDER_STATUSES.join(', ')}.`,
        });
      }

      const existingOrder = findOrderById.get(orderId);
      if (!existingOrder) {
        return res.status(404).json({ error: 'Order not found.' });
      }

      if (existingOrder.user_id !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'You do not have permission to update this order.' });
      }

      const allowedNext = STATUS_TRANSITIONS[existingOrder.status] || [];
      if (!allowedNext.includes(status)) {
        return res.status(400).json({
          error: `Cannot transition order from "${existingOrder.status}" to "${status}".`,
        });
      }

      updateOrderStatusStmt.run(status, orderId);
      const updatedOrder = hydrateOrder(findOrderById.get(orderId));

      return res.json({ order: updatedOrder });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
