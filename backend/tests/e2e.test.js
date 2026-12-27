import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createDatabase } from '../src/db/database.js';
import { createApp } from '../src/app.js';

async function runE2ETests() {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gebeta-e2e-'));
  const tempDbPath = path.join(tempDir, 'test.sqlite');

  let db;
  let server;

  try {
    db = createDatabase(tempDbPath);

    // Verify WAL mode and foreign keys are ON
    const journalMode = db.pragma('journal_mode', { simple: true });
    const foreignKeys = db.pragma('foreign_keys', { simple: true });
    assert.equal(journalMode.toLowerCase(), 'wal', 'SQLite must use WAL mode');
    assert.equal(foreignKeys, 1, 'SQLite foreign_keys must be ON');

    const app = createApp({
      db,
      config: {
        port: 0,
        jwtSecret: 'test-jwt-secret-e2e',
        jwtExpiresIn: '1h',
        dbPath: tempDbPath,
        corsOrigin: '*',
        nodeEnv: 'test',
      },
    });

    await new Promise((resolve) => {
      server = app.listen(0, resolve);
    });

    const { port } = server.address();
    const baseUrl = `http://127.0.0.1:${port}/api`;

    // 1. Health check
    const healthRes = await fetch(`${baseUrl}/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = await healthRes.json();
    assert.equal(healthJson.status, 'ok');
    assert.equal(healthJson.service, 'gebeta-api');
    assert.equal(healthJson.database, 'connected');

    // 2. Unauthenticated order request must fail with 401
    const unauthOrdersRes = await fetch(`${baseUrl}/orders`);
    assert.equal(unauthOrdersRes.status, 401);

    // 3. Register new Addis Ababa customer
    const registerRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Dawit Bekele',
        email: 'dawit@gebeta.et',
        password: 'Password123!',
        address: 'CMC, Michael Road, Addis Ababa',
        phone: '+251 91 555 0101',
      }),
    });
    assert.equal(registerRes.status, 201);
    const registerData = await registerRes.json();
    assert.ok(registerData.token, 'Register should return JWT token');
    assert.equal(registerData.user.email, 'dawit@gebeta.et');
    assert.equal(registerData.user.password_hash, undefined, 'Password hash must not be exposed');

    // 4. Login with registered customer
    const loginRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'dawit@gebeta.et',
        password: 'Password123!',
      }),
    });
    assert.equal(loginRes.status, 200);
    const loginData = await loginRes.json();
    const token = loginData.token;
    assert.ok(token);

    // 5. Fetch /auth/me
    const meRes = await fetch(`${baseUrl}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(meRes.status, 200);
    const meData = await meRes.json();
    assert.equal(meData.user.email, 'dawit@gebeta.et');

    // 6. Fetch Ethiopian restaurants & Fasting (Tsom) filter & menu
    const restListRes = await fetch(`${baseUrl}/restaurants?search=Doro%20Wat`);
    assert.equal(restListRes.status, 200);
    const restListData = await restListRes.json();
    assert.ok(restListData.restaurants.length >= 1, 'Search should match Yod Abyssinia Traditional');

    const fastingRes = await fetch(`${baseUrl}/restaurants?cuisine=${encodeURIComponent('Fasting (Tsom)')}`);
    assert.equal(fastingRes.status, 200);
    const fastingData = await fastingRes.json();
    assert.ok(fastingData.restaurants.length >= 3, 'Fasting (Tsom) filter should match restaurants with fasting dishes');

    const targetRestaurant = restListData.restaurants[0];
    const menuRes = await fetch(`${baseUrl}/restaurants/${targetRestaurant.id}`);
    assert.equal(menuRes.status, 200);
    const menuData = await menuRes.json();
    assert.ok(menuData.menuItems.length >= 4);

    const firstItem = menuData.menuItems[0];
    const secondItem = menuData.menuItems[1];

    // 7. Create order with spoofed client totals -> backend must compute exact ETB SQLite prices
    const expectedSubtotal = Math.round((firstItem.price * 1 + secondItem.price * 1) * 100) / 100;
    const expectedDeliveryFee = expectedSubtotal >= 800 ? 0 : 60;
    const expectedTotal = Math.round((expectedSubtotal + expectedDeliveryFee) * 100) / 100;

    const createOrderRes = await fetch(`${baseUrl}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        restaurant_id: targetRestaurant.id,
        delivery_address: 'CMC, Michael Road, Addis Ababa',
        phone: '+251 91 555 0101',
        payment_method: 'Telebirr',
        // Attempted price spoofing must be ignored:
        subtotal: 1,
        delivery_fee: 0,
        total: 1,
        items: [
          { menu_item_id: firstItem.id, quantity: 1, unit_price: 1 },
          { menu_item_id: secondItem.id, quantity: 1, unit_price: 1 },
        ],
      }),
    });
    assert.equal(createOrderRes.status, 201);
    const orderData = await createOrderRes.json();
    assert.equal(orderData.order.status, 'Pending');
    assert.equal(orderData.order.subtotal, expectedSubtotal);
    assert.equal(orderData.order.delivery_fee, expectedDeliveryFee);
    assert.equal(orderData.order.total, expectedTotal);
    assert.equal(orderData.order.items.length, 2);
    assert.ok(orderData.order.restaurant_address, 'Order should include restaurant_address for live map');

    const orderId = orderData.order.id;

    // 8. Verify another user cannot read or update this order (403)
    const user2Res = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Hanna Girma',
        email: 'hanna@gebeta.et',
        password: 'Password123!',
      }),
    });
    const user2Data = await user2Res.json();

    const forbiddenGet = await fetch(`${baseUrl}/orders/${orderId}`, {
      headers: { Authorization: `Bearer ${user2Data.token}` },
    });
    assert.equal(forbiddenGet.status, 403);

    // 9. Advance status: Pending -> Preparing -> Out for Delivery -> Delivered
    for (const nextStatus of ['Preparing', 'Out for Delivery', 'Delivered']) {
      const patchRes = await fetch(`${baseUrl}/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      assert.equal(patchRes.status, 200);
      const patchData = await patchRes.json();
      assert.equal(patchData.order.status, nextStatus);
    }

    // 10. Retrieve order history and confirm delivered order appears
    const historyRes = await fetch(`${baseUrl}/orders`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(historyRes.status, 200);
    const historyData = await historyRes.json();
    assert.equal(historyData.orders.length, 1);
    assert.equal(historyData.orders[0].status, 'Delivered');
    assert.equal(historyData.orders[0].total, expectedTotal);

    console.log('PASS: All Gebeta (ገበታ) backend E2E tests passed!');
  } finally {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    if (db) {
      db.close();
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

runE2ETests().catch((err) => {
  console.error('FAIL: E2E test failed:', err);
  process.exit(1);
});
