const express = require('express');
const http = require('http');
const path = require('path');
const crypto = require('crypto');
const { Server } = require('socket.io');
const store = require('./store');

const PORT = process.env.PORT || 4000;
const ADMIN_KEY = process.env.ADMIN_KEY || 'admin123'; // lab default only

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const items = store.load();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ---------- helpers ----------
const text = (v) => (typeof v === 'string' ? v.trim().slice(0, 80) : '');
const money = (v) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : null);
const hideToken = ({ token, ...rest }) => rest;
const fail = (res, code, error) => res.status(code).json({ error });

function commit(res, item, message) {
  store.save(items);
  io.emit('changed', message);          // real-time notification to all clients
  res.json(hideToken(item));
}

function admin(req, res, next) {
  if (req.get('x-admin-key') !== ADMIN_KEY) return fail(res, 401, 'Wrong admin key');
  next();
}

function find(req, res, expected) {
  const item = items.find((i) => i.id === req.params.id);
  if (!item) { fail(res, 404, 'Item not found'); return null; }
  if (item.status !== expected) { fail(res, 409, `Item is ${item.status}`); return null; }
  return item;
}

// ---------- seller ----------
app.post('/api/items', (req, res) => {
  const body = req.body || {};
  const title = text(body.title), seller = text(body.seller);
  const condition = text(body.condition), askingPrice = money(body.askingPrice);
  if (!title || !seller || !condition || !askingPrice) {
    return fail(res, 400, 'All fields are required and price must be positive');
  }
  const item = { id: crypto.randomUUID(), token: crypto.randomUUID(),
                 title, seller, condition, askingPrice, status: 'submitted' };
  items.push(item);
  store.save(items);
  io.emit('changed', `New request: ${title}`);
  res.status(201).json(item);           // token is returned only to the seller
});

app.post('/api/my', (req, res) => {
  const tokens = Array.isArray(req.body?.tokens) ? req.body.tokens : [];
  res.json(items.filter((i) => tokens.includes(i.token)));
});

app.post('/api/items/:id/respond', (req, res) => {
  const item = find(req, res, 'offered');
  if (!item) return;
  if (req.body?.token !== item.token) return fail(res, 403, 'Not your item');
  item.status = req.body.accept ? 'acquired' : 'declined';
  commit(res, item, `Seller ${item.status === 'acquired' ? 'accepted' : 'declined'}: ${item.title}`);
});

// ---------- admin ----------
app.get('/api/admin/items', admin, (req, res) => res.json(items.map(hideToken)));

app.post('/api/admin/items/:id/offer', admin, (req, res) => {
  const price = money(req.body?.price);
  if (!price) return fail(res, 400, 'Enter a valid offer');
  const item = find(req, res, 'submitted');
  if (!item) return;
  Object.assign(item, { offerPrice: price, status: 'offered' });
  commit(res, item, `Offer made: ${item.title}`);
});

app.post('/api/admin/items/:id/list', admin, (req, res) => {
  const refurbCost = money(req.body?.refurbCost);
  const sellingPrice = money(req.body?.sellingPrice);
  const item = find(req, res, 'acquired');
  if (!item) return;
  if (!refurbCost || !sellingPrice || sellingPrice <= item.offerPrice + refurbCost) {
    return fail(res, 400, 'Selling price must exceed acquisition + refurbishment cost');
  }
  Object.assign(item, { refurbCost, sellingPrice, status: 'listed' });
  commit(res, item, `Now on sale: ${item.title}`);
});

// ---------- buyer ----------
app.get('/api/shop', (req, res) => {
  res.json(items.filter((i) => i.status === 'listed')
    .map(({ id, title, condition, sellingPrice }) => ({ id, title, condition, sellingPrice })));
});

app.post('/api/shop/:id/buy', (req, res) => {
  const buyer = text(req.body?.buyer);
  if (!buyer) return fail(res, 400, 'Enter your name');
  const item = find(req, res, 'listed');   // blocks double selling
  if (!item) return;
  Object.assign(item, { buyer, status: 'sold' });
  store.save(items);
  io.emit('changed', `Sold: ${item.title}`);
  res.json({ title: item.title, paid: item.sellingPrice });
});

server.listen(PORT, () => console.log(`ReFurnish running on http://localhost:${PORT}`));
