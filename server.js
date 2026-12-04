const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(ORDERS_FILE)) fs.writeFileSync(ORDERS_FILE, '[]');
app.use(express.json({ limit: '100kb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.get('/api/health', (_req, res) => res.json({ ok: true, shop: 'DantaMitra' }));
app.post('/api/orders', (req, res) => {
  const { name, phone, address, items, total, paymentMethod } = req.body || {};
  if (!name || !phone || !address || !Array.isArray(items) || !items.length) {
    return res.status(400).json({ error: 'Please provide your name, phone, address and cart items.' });
  }
  if (!/^\d{10}$/.test(String(phone).replace(/\D/g, ''))) {
    return res.status(400).json({ error: 'Enter a valid 10-digit phone number.' });
  }
  const order = {
    id: 'DM' + Date.now().toString().slice(-8),
    createdAt: new Date().toISOString(), name: String(name).slice(0, 80),
    phone: String(phone).replace(/\D/g, '').slice(0, 10), address: String(address).slice(0, 500),
    items: items.slice(0, 20).map(item => ({ name: String(item.name).slice(0, 100), quantity: Math.max(1, Math.min(20, Number(item.quantity) || 1)), price: Math.max(0, Number(item.price) || 0) })),
    total: Math.max(0, Number(total) || 0), paymentMethod: paymentMethod === 'demo-qr' ? 'Demo QR preview (not paid)' : 'Cash on delivery',
    status: 'Order received (demo)'
  };
  const orders = JSON.parse(fs.readFileSync(ORDERS_FILE, 'utf8'));
  orders.unshift(order);
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2));
  res.status(201).json({ ok: true, order });
});
app.get('/admin', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'admin.html')));
app.get('/api/admin/orders', (req, res) => {
  const key = process.env.ADMIN_KEY || 'dantamitra-demo';
  if (req.headers['x-admin-key'] !== key) return res.status(401).json({ error: 'Incorrect admin key.' });
  res.json(JSON.parse(fs.readFileSync(ORDERS_FILE, 'utf8')));
});
app.get('*', (_req, res) => res.status(404).sendFile(path.join(__dirname, 'public', '404.html')));
function startServer(port) {
  const server = app.listen(port, () => console.log(`DantaMitra store running at http://localhost:${port}`));
  server.on('error', error => {
    if (error.code === 'EADDRINUSE' && port < Number(PORT) + 20) {
      console.log(`Port ${port} is busy; trying ${port + 1}...`);
      startServer(port + 1);
    } else {
      console.error(error);
      process.exitCode = 1;
    }
  });
}
startServer(Number(PORT));
