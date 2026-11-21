# PRD - Sistem Informasi Inventory (Sistem Informasi Inventory berbasis website)

## Ringkasan Proyek
Aplikasi website untuk mengelola stok barang di gudang secara efisien. Membantu Admin Gudang, Manajer, Staf Pembelian, dan Admin Sistem dalam mengontrol barang masuk, keluar, dan opname.

## Functional Requirements (FR)

| ID | Kebutuhan |
| :--- | :--- |
| FR-01 | Pengguna dapat melakukan login dengan aman. |
| FR-02 | Tampilan menu berbeda berdasarkan peran (Admin Gudang, Manajer/Pemilik, Staf Pembelian, Admin Sistem). |
| FR-03 | Manajemen data master: Barang, Kategori, Pemasok (CRUD). |
| FR-04 | Pencatatan barang masuk (pembelian/restock). |
| FR-05 | Pencatatan barang keluar (penjualan/distribusi). |
| FR-06 | Peringatan stok minimum (visual). |
| FR-07 | Pencarian dan filter barang berdasarkan kategori/pemasok. |
| FR-08 | Tabel data besar dilengkapi paginasi. |
| FR-09 | Validasi input data (Frontend & Backend). |
| FR-10 | Tolak barang keluar jika stok tidak mencukupi. |
| FR-11 | Update stok otomatis di server saat transaksi terjadi. |
| FR-12 | Laporan barang masuk dan keluar (PDF/Excel). |
| FR-13 | Fitur Stock Opname untuk penyesuaian stok fisik. |
| FR-14 | Riwayat aktivitas (activity logs) untuk setiap perubahan stok. |
| FR-15 | Manajemen pengguna (khusus Administrator). |
| FR-16 | Backup database otomatis. |
| FR-17 | Keamanan akses (sesi 30 menit). |

## Non-Functional Requirements (NFR)
- Responsif di ponsel dan desktop.
- Keamanan: SQL Injection, XSS, CSRF protection.
- Performa: Pencarian di bawah 2 detik.
- Kemudahan: Form transaksi keyboard-only friendly.
