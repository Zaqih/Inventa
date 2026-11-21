# Sistem Informasi Inventory

Aplikasi website untuk mengelola stok barang gudang.

- Backend: Laravel 13 (REST API) + Laravel Sanctum + MySQL
- Frontend: React 19 (Vite) + Tailwind CSS + Axios

## Menjalankan

Prasyarat: PHP 8.3+, Composer, Node 20+, MySQL (Laragon).

### Backend

```bash
cd backend
composer install
cp .env.example .env      # lalu sesuaikan DB_* (MySQL)
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

API berjalan di `http://127.0.0.1:8000/api`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Aplikasi berjalan di `http://localhost:5173`. Vite mem-proxy `/api` ke backend.

## Akun Demo

Semua password: `password`

| Email | Peran |
| --- | --- |
| admin@inventory.test | Administrator Sistem |
| gudang@inventory.test | Admin Gudang |
| manajer@inventory.test | Manajer / Pemilik |
| pembelian@inventory.test | Staf Pembelian |

## Pengujian

```bash
cd backend && php artisan test     # PHPUnit: logika stok, hak akses, auth
cd frontend && npm test            # Vitest: validasi form transaksi
```

## Endpoint API

| Metode | URL | Keterangan |
| --- | --- | --- |
| POST | /api/login | Login, mengembalikan token Sanctum |
| POST | /api/logout | Logout (hapus token aktif) |
| GET | /api/me | Data pengguna aktif |
| GET | /api/dashboard | Ringkasan stok, peringatan minimum, aktivitas |
| GET/POST/PUT/DELETE | /api/categories | Master kategori |
| GET/POST/PUT/DELETE | /api/suppliers | Master pemasok |
| GET/POST/PUT/DELETE | /api/items | Master barang (search, filter, paginasi) |
| GET/POST | /api/transactions | Transaksi stok (in / out / opname) |
| GET | /api/reports | Laporan transaksi |
| GET | /api/reports/export | Ekspor CSV (Excel) |
| GET/POST/PUT/DELETE | /api/users | Manajemen pengguna (khusus administrator) |

Semua endpoint selain `/api/login` memerlukan header `Authorization: Bearer <token>`.

## Referensi PRD

FR-01 s.d. FR-17. Lihat `PRD.md` dan `DESIGN.md`.
