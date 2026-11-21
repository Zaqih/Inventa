# Sistem Informasi Inventory Implementation Plan

**Goal:** Membangun Sistem Informasi Inventory berbasis website (Laravel REST API + React Frontend) sesuai PRD dan DESIGN.md.

**Architecture:** Monorepo dengan folder backend (Laravel) dan frontend (React Vite).

**Tech Stack:** 
- Frontend: React (Vite), React Router, Axios, Tailwind CSS
- Backend: Laravel (REST API), Laravel Sanctum, MySQL
- Alat uji: PHPUnit (backend) & Vitest (frontend)

**Spec:** `PRD.md`, `DESIGN.md`, dan `AGENTS.md`

## Tasks

### Task 1: Setup Backend (Laravel) & Migrations
- [ ] Buat skema migrasi tabel `users`, `categories`, `suppliers`, `items`, `transactions`, `activity_logs`.
- [ ] Jalankan migrasi dan pastikan database MySQL terhubung.

### Task 2: Backend Authentication & Master Data API
- [ ] Implementasi Laravel Sanctum untuk Login & Role-based Access Control (FR-01, FR-02).
- [ ] Buat API CRUD untuk Kategori, Pemasok, dan Barang (FR-03).

### Task 3: Backend Inventory Transactions API
- [ ] Buat API Barang Masuk (FR-04) dengan update stok otomatis (FR-11).
- [ ] Buat API Barang Keluar (FR-05) dengan validasi stok cukup (FR-10).
- [ ] Buat pencatatan ke `activity_logs` (FR-14).

### Task 4: Frontend Setup & Authentication UI
- [ ] Inisialisasi React Vite project dengan Tailwind CSS.
- [ ] Buat halaman Login & manajemen sesi token (FR-01, FR-17).
- [ ] Buat Dashboard & Sidebar menu sesuai peran (FR-02).

### Task 5: Frontend Inventory Management UI
- [ ] Buat halaman Data Master (Barang, Kategori, Pemasok) dengan pencarian dan paginasi (FR-03, FR-07, FR-08).
- [ ] Buat halaman Transaksi Barang Masuk & Barang Keluar dengan validasi sisi klien (FR-04, FR-05, FR-09).
- [ ] Tambahkan indikator visual peringatan stok minimum (FR-06).
