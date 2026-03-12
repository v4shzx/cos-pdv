const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const db = require('./database');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Servir archivos estáticos del frontend (dist) en producción
app.use(express.static(path.join(__dirname, '../dist')));

// ─────────────────────────────────────────────────────────────────────────────
// PRODUCTOS
// ─────────────────────────────────────────────────────────────────────────────

app.get('/api/products', (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM products ORDER BY id').all();
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/products', (req, res) => {
  try {
    const { nombre, categoria, stock, minimo, precio, image } = req.body;
    let estado = 'En Stock';
    if (stock <= 0) estado = 'Crítico';
    else if (stock <= minimo) estado = 'Stock Bajo';

    const result = db.prepare(
      `INSERT INTO products (nombre, categoria, stock, minimo, precio, estado, image) VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(nombre, categoria, stock, minimo, precio, estado, image || '');

    const newProduct = db.prepare('SELECT * FROM products WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(newProduct);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/products/:id', (req, res) => {
  try {
    const { nombre, categoria, stock, minimo, precio, image } = req.body;
    let estado = 'En Stock';
    if (stock <= 0) estado = 'Crítico';
    else if (stock <= minimo) estado = 'Stock Bajo';

    db.prepare(
      `UPDATE products SET nombre=?, categoria=?, stock=?, minimo=?, precio=?, estado=?, image=? WHERE id=?`
    ).run(nombre, categoria, stock, minimo, precio, estado, image || '', req.params.id);

    const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/products/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// EMPLEADOS
// ─────────────────────────────────────────────────────────────────────────────

app.get('/api/employees', (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM employees ORDER BY id').all();
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/employees', (req, res) => {
  try {
    const { nombre, cargo, turno, salario, estado } = req.body;
    const sal = salario.startsWith('$') ? salario : `$${salario}`;
    const result = db.prepare(
      `INSERT INTO employees (nombre, cargo, turno, salario, estado) VALUES (?, ?, ?, ?, ?)`
    ).run(nombre, cargo, turno, sal, estado);

    const newEmployee = db.prepare('SELECT * FROM employees WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(newEmployee);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/employees/:id', (req, res) => {
  try {
    const { nombre, cargo, turno, salario, estado } = req.body;
    const sal = salario.startsWith('$') ? salario : `$${salario}`;
    db.prepare(
      `UPDATE employees SET nombre=?, cargo=?, turno=?, salario=?, estado=? WHERE id=?`
    ).run(nombre, cargo, turno, sal, estado, req.params.id);

    const updated = db.prepare('SELECT * FROM employees WHERE id = ?').get(req.params.id);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/employees/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM employees WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// PEDIDOS
// ─────────────────────────────────────────────────────────────────────────────

app.get('/api/pedidos', (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM pedidos ORDER BY fecha DESC').all();
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/pedidos', (req, res) => {
  try {
    const { cliente, fecha, entrega, productos, total, estado } = req.body;
    // Generar ID P-XXX basado en el total de registros
    const count = db.prepare('SELECT COUNT(*) as c FROM pedidos').get().c;
    const id = `P-${String(count + 1).padStart(3, '0')}`;
    const totalFormatted = total.startsWith('$') ? total : `$${total}`;

    db.prepare(
      `INSERT INTO pedidos (id, cliente, fecha, entrega, productos, total, estado) VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(id, cliente, fecha, entrega, productos, totalFormatted, estado);

    const newPedido = db.prepare('SELECT * FROM pedidos WHERE id = ?').get(id);
    res.status(201).json(newPedido);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/pedidos/:id', (req, res) => {
  try {
    const { cliente, fecha, entrega, productos, total, estado } = req.body;
    const totalFormatted = total.startsWith('$') ? total : `$${total}`;
    db.prepare(
      `UPDATE pedidos SET cliente=?, fecha=?, entrega=?, productos=?, total=?, estado=? WHERE id=?`
    ).run(cliente, fecha, entrega, productos, totalFormatted, estado, req.params.id);

    const updated = db.prepare('SELECT * FROM pedidos WHERE id = ?').get(req.params.id);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/pedidos/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM pedidos WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// FINANZAS
// ─────────────────────────────────────────────────────────────────────────────

app.get('/api/finanzas', (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM finanzas ORDER BY fecha DESC, id DESC').all();
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/finanzas', (req, res) => {
  try {
    const { concepto, monto, tipo, fecha } = req.body;
    const result = db.prepare(
      `INSERT INTO finanzas (concepto, monto, tipo, fecha) VALUES (?, ?, ?, ?)`
    ).run(concepto, monto, tipo, fecha);

    const newRecord = db.prepare('SELECT * FROM finanzas WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(newRecord);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/finanzas/:id', (req, res) => {
  try {
    const { concepto, monto, tipo, fecha } = req.body;
    db.prepare(
      `UPDATE finanzas SET concepto=?, monto=?, tipo=?, fecha=? WHERE id=?`
    ).run(concepto, monto, tipo, fecha, req.params.id);

    const updated = db.prepare('SELECT * FROM finanzas WHERE id = ?').get(req.params.id);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/finanzas/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM finanzas WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// VENTAS  –  Endpoint principal de cobro
// Recibe: { items: [{id, name, quantity, price}], total, discount, paymentMethod }
// Hace dentro de una transacción SQLite:
//   1. Descuenta stock de cada producto y recalcula su estado
//   2. Registra la venta como ingreso en finanzas
// Devuelve: { finanza, updatedProducts }
// ─────────────────────────────────────────────────────────────────────────────

app.post('/api/ventas', (req, res) => {
  try {
    const { items, total, discount, paymentMethod } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'El carrito está vacío' });
    }

    // Verificar stock suficiente antes de iniciar la transacción
    for (const item of items) {
      const product = db.prepare('SELECT * FROM products WHERE id = ?').get(item.id);
      if (!product) return res.status(404).json({ error: `Producto #${item.id} no encontrado` });
      if (product.stock < item.quantity) {
        return res.status(400).json({ error: `Stock insuficiente para "${product.nombre}". Disponible: ${product.stock}` });
      }
    }

    // Ejecutar todo en una transacción atómica
    const processVenta = db.transaction(() => {
      const updatedProducts = [];

      for (const item of items) {
        const product = db.prepare('SELECT * FROM products WHERE id = ?').get(item.id);
        const newStock = product.stock - item.quantity;

        let estado = 'En Stock';
        if (newStock <= 0)            estado = 'Crítico';
        else if (newStock <= product.minimo) estado = 'Stock Bajo';

        db.prepare(
          `UPDATE products SET stock = ?, estado = ? WHERE id = ?`
        ).run(newStock, estado, item.id);

        updatedProducts.push({ ...product, stock: newStock, estado });
      }

      // Registrar ingreso en finanzas
      const today = new Date().toISOString().split('T')[0];
      const itemSummary = items.map(i => `${i.name} x${i.quantity}`).join(', ');
      const concepto = `Venta POS – ${itemSummary}`;

      const result = db.prepare(
        `INSERT INTO finanzas (concepto, monto, tipo, fecha) VALUES (?, ?, 'ingreso', ?)`
      ).run(concepto, total, today);

      const finanza = db.prepare('SELECT * FROM finanzas WHERE id = ?').get(result.lastInsertRowid);

      return { finanza, updatedProducts };
    });

    const outcome = processVenta();
    res.status(201).json(outcome);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// HEALTH CHECK
// ─────────────────────────────────────────────────────────────────────────────

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Middleware para manejar SPA (fallback a index.html)
app.use((req, res, next) => {
  if (!req.path.startsWith('/api')) {
    const indexPath = path.join(__dirname, '../dist/index.html');
    if (fs.existsSync(indexPath)) {
      return res.sendFile(indexPath);
    }
  }
  next();
});

app.listen(PORT, () => {
  console.log(`✅ API POS en http://localhost:${PORT}`);
  console.log(`📦 Base de datos SQLite: ${path.join(__dirname, 'data', 'pdv.db')}`);
});

