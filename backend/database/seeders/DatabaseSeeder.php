<?php

namespace Database\Seeders;

use App\Models\ActivityLog;
use App\Models\Category;
use App\Models\Item;
use App\Models\Supplier;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $users = [
            ['name' => 'Administrator Sistem', 'email' => 'admin@inventory.test', 'role' => 'administrator'],
            ['name' => 'Admin Gudang', 'email' => 'gudang@inventory.test', 'role' => 'admin_gudang'],
            ['name' => 'Manajer Operasional', 'email' => 'manajer@inventory.test', 'role' => 'manajer'],
            ['name' => 'Staf Pembelian', 'email' => 'pembelian@inventory.test', 'role' => 'staf_pembelian'],
        ];

        foreach ($users as $user) {
            User::create([...$user, 'password' => Hash::make('password')]);
        }

        $categories = collect(['Material Bangunan', 'Besi & Logam', 'Cat & Finishing', 'Alat Kerja'])
            ->map(fn ($name) => Category::create(['name' => $name]));

        $suppliers = collect([
            ['name' => 'CV Sumber Makmur', 'phone' => '081234567890', 'address' => 'Jl. Industri No. 12, Bandung'],
            ['name' => 'PT Baja Nusantara', 'phone' => '082198765432', 'address' => 'Jl. Raya Cikampek Km 8'],
            ['name' => 'Toko Cat Pelangi', 'phone' => '085712345678', 'address' => 'Jl. Merdeka No. 45'],
        ])->map(fn ($supplier) => Supplier::create($supplier));

        $items = [
            ['name' => 'Semen Portland 50kg', 'sku' => 'BRG-001', 'unit' => 'sak', 'category' => 0, 'supplier' => 0, 'stock_current' => 45, 'stock_min' => 10],
            ['name' => 'Besi Beton 10mm', 'sku' => 'BRG-002', 'unit' => 'batang', 'category' => 1, 'supplier' => 1, 'stock_current' => 3, 'stock_min' => 15],
            ['name' => 'Cat Tembok Putih 5kg', 'sku' => 'BRG-003', 'unit' => 'kaleng', 'category' => 2, 'supplier' => 2, 'stock_current' => 24, 'stock_min' => 8],
            ['name' => 'Palu Kambing', 'sku' => 'BRG-004', 'unit' => 'pcs', 'category' => 3, 'supplier' => 0, 'stock_current' => 12, 'stock_min' => 5],
            ['name' => 'Pasir Beton 1m3', 'sku' => 'BRG-005', 'unit' => 'kubik', 'category' => 0, 'supplier' => 0, 'stock_current' => 8, 'stock_min' => 10],
        ];

        $admin = User::where('role', 'admin_gudang')->first();

        foreach ($items as $row) {
            $item = Item::create([
                'category_id' => $categories[$row['category']]->id,
                'supplier_id' => $suppliers[$row['supplier']]->id,
                'name' => $row['name'],
                'sku' => $row['sku'],
                'unit' => $row['unit'],
                'stock_current' => $row['stock_current'],
                'stock_min' => $row['stock_min'],
            ]);

            Transaction::create([
                'item_id' => $item->id,
                'user_id' => $admin->id,
                'type' => 'in',
                'quantity' => $row['stock_current'],
                'stock_before' => 0,
                'stock_after' => $row['stock_current'],
                'date' => now()->subDays(3),
                'notes' => 'Stok awal gudang',
            ]);

            ActivityLog::create([
                'user_id' => $admin->id,
                'item_id' => $item->id,
                'action' => 'in',
                'description' => "Stok awal {$item->name}: 0 -> {$row['stock_current']}",
            ]);
        }
    }
}
