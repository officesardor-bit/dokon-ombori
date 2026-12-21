# Do'kon ombori — Backend API

"Do'kon ombori" (Inventory Management System) ilovasining Node.js, Express.js va PostgreSQL asosidagi backend qismi.

## Talablar

- Node.js (v18+ tavsiya etiladi)
- PostgreSQL (14+)

## O'rnatish va ishga tushirish

1. `backend` papkasiga kiring va paketlarni o'rnating:

```bash
cd backend
npm install
```

2. PostgreSQL da yangi ma'lumotlar bazasi yarating (masalan, `dokon_ombori`):

```sql
CREATE DATABASE dokon_ombori;
```

3. Jadvallarni yaratish va boshlang'ich test ma'lumotlarini kiritish uchun `src/database/init.sql` faylini ishga tushiring:

```bash
psql -U postgres -d dokon_ombori -f src/database/init.sql
```

4. `.env.example` asosida `.env` faylini yarating va PostgreSQL ma'lumotlaringizni kiriting:

```bash
cp .env.example .env
```

5. Serverni ishga tushiring:

```bash
# Oddiy ishga tushirish
npm start

# Rivojlantirish rejimi (fayllar o'zgarganda avtomatik qayta yuklanadi)
npm run dev
```

Server `http://localhost:5000` manzilida ishga tushadi va `http://localhost:5173` uchun CORS ochiq bo'ladi.

## API Endpointlar

- `GET /api/health` — server va baza ulanish holati
- `GET /api/dashboard` — umumiy statistika, tugayotgan mahsulotlar va oxirgi 5 ta kirim-chiqim
- `GET /api/categories` — barcha kategoriyalar va har biridagi mahsulotlar soni
- `POST /api/categories` — yangi kategoriya qo'shish (`{ name }`)
- `DELETE /api/categories/:id` — kategoriyani o'chirish
- `GET /api/products` — mahsulotlar ro'yxati (`?search=...&category_id=...&low_stock=true`)
- `POST /api/products` — yangi mahsulot qo'shish
- `PUT /api/products/:id` — mahsulotni tahrirlash
- `DELETE /api/products/:id` — mahsulotni o'chirish
- `GET /api/stock-logs` — kirim-chiqim tarixi (`?type=in` yoki `?type=out`)
- `POST /api/stock-logs` — tranzaksiya ichida kirim/chiqim amali (`{ productId, type, quantity, note }`)
