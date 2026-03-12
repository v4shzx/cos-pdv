const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'pdv.db');
const db = new Database(DB_PATH);

// Activar soporte para foreign keys
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// ─── Crear tablas si no existen ──────────────────────────────────────────────

db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre    TEXT    NOT NULL,
    categoria TEXT    NOT NULL,
    stock     INTEGER NOT NULL DEFAULT 0,
    minimo    INTEGER NOT NULL DEFAULT 0,
    precio    REAL    NOT NULL DEFAULT 0,
    estado    TEXT    NOT NULL DEFAULT 'En Stock',
    image     TEXT    DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS employees (
    id      INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre  TEXT NOT NULL,
    cargo   TEXT NOT NULL,
    turno   TEXT NOT NULL,
    salario TEXT NOT NULL,
    estado  TEXT NOT NULL DEFAULT 'Activo'
  );

  CREATE TABLE IF NOT EXISTS pedidos (
    id        TEXT    PRIMARY KEY,
    cliente   TEXT    NOT NULL,
    fecha     TEXT    NOT NULL,
    entrega   TEXT    NOT NULL,
    productos TEXT    NOT NULL,
    total     TEXT    NOT NULL,
    estado    TEXT    NOT NULL DEFAULT 'Pendiente'
  );

  CREATE TABLE IF NOT EXISTS finanzas (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    concepto TEXT    NOT NULL,
    monto    REAL    NOT NULL,
    tipo     TEXT    NOT NULL CHECK(tipo IN ('ingreso', 'gasto')),
    fecha    TEXT    NOT NULL
  );
`);

// ─── Seed: insertar datos iniciales solo si las tablas están vacías ──────────

const seedProducts = db.prepare('SELECT COUNT(*) as count FROM products').get();
if (seedProducts.count === 0) {
  const insert = db.prepare(`INSERT INTO products (nombre, categoria, stock, minimo, precio, estado, image) VALUES (?, ?, ?, ?, ?, ?, ?)`);
  [
    ['Chocolate',  'Cupcakes', 45,  20, 6.00, 'En Stock',   'https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?auto=format&fit=crop&q=80&w=200&h=200'],
    ['Vainilla',   'Cupcakes', 38,  20, 5.00, 'En Stock',   'https://images.unsplash.com/photo-1550617931-e17a7b70dce2?auto=format&fit=crop&q=80&w=200&h=200'],
    ['Fresa',      'Cupcakes', 12,  15, 7.00, 'Stock Bajo', 'https://images.unsplash.com/photo-1614707267537-b85aaf00c4b7?auto=format&fit=crop&q=80&w=200&h=200'],
    ['Piña-Coco',  'Cupcakes', 25,  15, 7.00, 'En Stock',   'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&q=80&w=200&h=200'],
    ['Oreo',       'Cupcakes', 30,  15, 8.00, 'En Stock',   'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&q=80&w=200&h=200'],
    ['Café',       'Cupcakes', 20,  10, 6.50, 'En Stock',   'https://images.unsplash.com/photo-1587668178277-295251f900ce?auto=format&fit=crop&q=80&w=200&h=200'],
    ['Leche',      'Insumos',  50,  15, 1.50, 'En Stock',   ''],
    ['Harina',     'Insumos',   5,  20, 2.50, 'Crítico',    ''],
    ['Huevos',     'Insumos', 120,  60, 3.00, 'En Stock',   ''],
    ['Azúcar',     'Insumos',  10,  30, 1.20, 'Stock Bajo', ''],
  ].forEach(row => insert.run(...row));
}

const seedEmployees = db.prepare('SELECT COUNT(*) as count FROM employees').get();
if (seedEmployees.count === 0) {
  const insert = db.prepare(`INSERT INTO employees (nombre, cargo, turno, salario, estado) VALUES (?, ?, ?, ?, ?)`);
  [
    ['Sofia Martinez', 'Gerente',   'Mañana', '$1,200', 'Activo'],
    ['Carlos Rivera',  'Repostero', 'Mañana', '$900',   'Activo'],
    ['Lucia Torres',   'Vendedora', 'Tarde',  '$750',   'Activo'],
    ['Miguel Herrera', 'Vendedor',  'Noche',  '$750',   'Inactivo'],
  ].forEach(row => insert.run(...row));
}

const seedPedidos = db.prepare('SELECT COUNT(*) as count FROM pedidos').get();
if (seedPedidos.count === 0) {
  const insert = db.prepare(`INSERT INTO pedidos (id, cliente, fecha, entrega, productos, total, estado) VALUES (?, ?, ?, ?, ?, ?, ?)`);
  [
    ['P-001', 'María García', '2024-01-15', '2024-01-16', 'Cupcakes Chocolate x24', '$144.00', 'En Proceso'],
    ['P-002', 'Juan Pérez',   '2024-01-14', '2024-01-15', 'Cupcakes Vainilla x50',  '$250.00', 'Completado'],
    ['P-003', 'Ana López',    '2024-01-16', '2024-01-18', 'Cupcakes Red Velvet x12','$84.00',  'Pendiente'],
  ].forEach(row => insert.run(...row));
}

const seedFinanzas = db.prepare('SELECT COUNT(*) as count FROM finanzas').get();
if (seedFinanzas.count === 0) {
  const insert = db.prepare(`INSERT INTO finanzas (concepto, monto, tipo, fecha) VALUES (?, ?, ?, ?)`);
  [
    ['Ingresos por Ventas',       3450.00, 'ingreso', '2024-01-15'],
    ['Compra de Ingredientes',     850.00, 'gasto',   '2024-01-14'],
    ['Salarios Empleados',        2100.00, 'gasto',   '2024-01-13'],
    ['Servicios Públicos',         250.00, 'gasto',   '2024-01-12'],
  ].forEach(row => insert.run(...row));
}

const finalCount = db.prepare('SELECT COUNT(*) as count FROM products').get().count;
console.log(`📊 Base de Datos: ${finalCount} productos cargados.`);

module.exports = db;
