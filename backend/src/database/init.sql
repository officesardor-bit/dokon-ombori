-- Do'kon ombori (Inventory Management System) PostgreSQL sxemasi va boshlang'ich ma'lumotlari

CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) UNIQUE NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  category_id INT REFERENCES categories(id) ON DELETE SET NULL,
  price NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
  quantity INT NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  min_limit INT NOT NULL DEFAULT 5 CHECK (min_limit >= 0),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS stock_logs (
  id SERIAL PRIMARY KEY,
  product_id INT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  type VARCHAR(10) NOT NULL CHECK (type IN ('in', 'out')),
  quantity INT NOT NULL CHECK (quantity > 0),
  note TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Qidiruv va saralash tezligini oshirish uchun indekslar
CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_stock_logs_product_id ON stock_logs(product_id);
CREATE INDEX IF NOT EXISTS idx_stock_logs_created_at ON stock_logs(created_at DESC);

-- Boshlang'ich test kategoriyalari
INSERT INTO categories (name) VALUES
  ('Oziq-ovqat'),
  ('Ichimliklar'),
  ('Sut mahsulotlari'),
  ('Maishiy kimyo'),
  ('Shirinliklar')
ON CONFLICT (name) DO NOTHING;

-- Boshlang'ich test mahsulotlari (faqat jadval bo'sh bo'lganda kiritiladi)
INSERT INTO products (name, category_id, price, quantity, min_limit)
SELECT v.name, c.id, v.price, v.quantity, v.min_limit
FROM (
  VALUES
    ('Shakar (1 kg)', 'Oziq-ovqat', 14500.00, 45, 15),
    ('Kungaboqar yog''i (1 L)', 'Oziq-ovqat', 19000.00, 8, 12),
    ('Coca-Cola (1.5 L)', 'Ichimliklar', 13000.00, 36, 20),
    ('Nestle suv (1.5 L)', 'Ichimliklar', 4500.00, 5, 24),
    ('Sut 2.5% (1 L)', 'Sut mahsulotlari', 11500.00, 0, 10),
    ('Qatiq (500 g)', 'Sut mahsulotlari', 7500.00, 18, 10),
    ('Kir yuvish kukuni (3 kg)', 'Maishiy kimyo', 54000.00, 4, 6),
    ('Idish yuvish geli (500 ml)', 'Maishiy kimyo', 16000.00, 22, 8),
    ('Shokoladli pechenye (400 g)', 'Shirinliklar', 21000.00, 0, 8),
    ('Un (Oliy nav, 2 kg)', 'Oziq-ovqat', 18500.00, 28, 10)
) AS v(name, category_name, price, quantity, min_limit)
JOIN categories c ON c.name = v.category_name
WHERE NOT EXISTS (SELECT 1 FROM products);

-- Boshlang'ich kirim-chiqim yozuvlari (faqat jadval bo'sh bo'lganda kiritiladi)
INSERT INTO stock_logs (product_id, type, quantity, note, created_at)
SELECT p.id, v.type, v.quantity, v.note, CURRENT_TIMESTAMP - v.age
FROM (
  VALUES
    ('Shakar (1 kg)', 'in', 25, 'Taminotchidan yangi partiya keldi', INTERVAL '1 hour'),
    ('Kungaboqar yog''i (1 L)', 'out', 6, 'Kundalik chakana savdo', INTERVAL '2 hours'),
    ('Coca-Cola (1.5 L)', 'in', 24, 'Haftalik ichimliklar kirimi', INTERVAL '3 hours'),
    ('Sut 2.5% (1 L)', 'out', 10, 'Ertalabki savdo orqali chiqim', INTERVAL '4 hours'),
    ('Nestle suv (1.5 L)', 'out', 15, 'Ulgurji buyurtma uchun chiqarildi', INTERVAL '1 day'),
    ('Idish yuvish geli (500 ml)', 'in', 12, 'Ombor zaxirasi to''ldirildi', INTERVAL '2 days')
) AS v(product_name, type, quantity, note, age)
JOIN products p ON p.name = v.product_name
WHERE NOT EXISTS (SELECT 1 FROM stock_logs);
