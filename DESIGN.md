# DESIGN.md

## Arsitektur
- **Frontend:** React (Vite) + Tailwind CSS.
- **Backend:** Laravel (REST API) + MySQL.
- **Authentication:** Laravel Sanctum.

## Struktur Database (Skema Ringkas)
1. **users**: id, name, email, password, role.
2. **categories**: id, name, description.
3. **suppliers**: id, name, phone, address.
4. **items**: id, category_id, supplier_id, name, sku, stock_min, stock_current.
5. **transactions**: id, item_id, user_id, type (in/out/opname), quantity, date, notes.
6. **activity_logs**: id, user_id, action, target_id, timestamp.

## Alur Transaksi (Stok)
- **Barang Masuk (FR-04):** `items.stock_current += quantity` + `transactions` (type: in).
- **Barang Keluar (FR-05):** `items.stock_current -= quantity` + `transactions` (type: out).
- **Validasi:** `if (type == 'out' && items.stock_current < quantity) throw Error`.
