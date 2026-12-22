<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $password = Hash::make('password');

        User::updateOrCreate(
            ['email' => 'admin@inventory.test'],
            ['name' => 'Administrator', 'password' => $password, 'role' => 'administrator']
        );
        User::updateOrCreate(
            ['email' => 'gudang@inventory.test'],
            ['name' => 'Admin Gudang', 'password' => $password, 'role' => 'admin_gudang']
        );
        User::updateOrCreate(
            ['email' => 'manajer@inventory.test'],
            ['name' => 'Manajer Gudang', 'password' => $password, 'role' => 'manajer']
        );
        User::updateOrCreate(
            ['email' => 'pembelian@inventory.test'],
            ['name' => 'Staf Pembelian', 'password' => $password, 'role' => 'staf_pembelian']
        );
    }
}
