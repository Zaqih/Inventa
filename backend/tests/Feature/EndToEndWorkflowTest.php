<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Item;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Tests\TestCase;

class EndToEndWorkflowTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;
    private User $gudang;
    private User $pembelian;
    private User $manajer;
    private Category $category;
    private Supplier $supplier;
    private Item $item;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->create(['name' => 'Admin Sistem', 'email' => 'admin@test.com', 'role' => 'administrator']);
        $this->gudang = User::factory()->create(['name' => 'Staf Gudang', 'email' => 'gudang@test.com', 'role' => 'admin_gudang']);
        $this->pembelian = User::factory()->create(['name' => 'Staf Pembelian', 'email' => 'pembelian@test.com', 'role' => 'staf_pembelian']);
        $this->manajer = User::factory()->create(['name' => 'Manajer Toko', 'email' => 'manajer@test.com', 'role' => 'manajer']);

        $this->category = Category::create(['name' => 'Elektronik']);
        $this->supplier = Supplier::create(['name' => 'PT Sumber Makmur', 'phone' => '08123456789']);
        $this->item = Item::create([
            'category_id' => $this->category->id,
            'supplier_id' => $this->supplier->id,
            'name' => 'Monitor 24 Inch',
            'sku' => 'MON-24-001',
            'unit' => 'unit',
            'stock_current' => 10,
            'stock_min' => 5,
        ]);
    }

    /**
     * ALUR 1: RBAC & Hak Akses
     */
    public function test_alur_1_rbac_and_role_access(): void
    {
        // 1. Manajer dilarang membuat mutasi transaksi
        $this->actingAs($this->manajer)
            ->postJson('/api/transactions', [
                'item_id' => $this->item->id,
                'type' => 'in',
                'quantity' => 5,
                'date' => '2026-01-01',
            ])
            ->assertForbidden();

        // 2. Staf Pembelian dilarang transaksi keluar
        $this->actingAs($this->pembelian)
            ->postJson('/api/transactions', [
                'item_id' => $this->item->id,
                'type' => 'out',
                'quantity' => 2,
                'date' => '2026-01-01',
            ])
            ->assertForbidden();

        // 3. Hanya Administrator yang dapat mengakses manajemen pengguna
        $this->actingAs($this->gudang)->getJson('/api/users')->assertForbidden();
        $this->actingAs($this->admin)->getJson('/api/users')->assertOk();
    }

    /**
     * ALUR 2: Pengadaan & Barang Masuk dengan No. Referensi
     */
    public function test_alur_2_procurement_and_stock_in(): void
    {
        $this->actingAs($this->pembelian)
            ->postJson('/api/transactions', [
                'item_id' => $this->item->id,
                'type' => 'in',
                'reference_no' => 'PO-2026-0099',
                'quantity' => 20,
                'date' => '2026-01-10',
                'notes' => 'Penerimaan batch 1',
            ])
            ->assertCreated()
            ->assertJsonPath('reference_no', 'PO-2026-0099')
            ->assertJsonPath('stock_before', 10)
            ->assertJsonPath('stock_after', 30);

        $this->assertSame(30, $this->item->fresh()->stock_current);
        $this->assertDatabaseHas('activity_logs', [
            'item_id' => $this->item->id,
            'action' => 'in',
        ]);
    }

    /**
     * ALUR 3: Pengeluaran Barang & Pencegahan Stok Negatif
     */
    public function test_alur_3_outbound_and_negative_stock_prevention(): void
    {
        // 1. Penolakan bila keluar > stok tersedia (stok = 10, coba keluar 15)
        $this->actingAs($this->gudang)
            ->postJson('/api/transactions', [
                'item_id' => $this->item->id,
                'type' => 'out',
                'reference_no' => 'SJ-2026-001',
                'quantity' => 15,
                'date' => '2026-01-11',
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['quantity']);

        // 2. Berhasil jika keluar sesuai stok (keluar 4)
        $this->actingAs($this->gudang)
            ->postJson('/api/transactions', [
                'item_id' => $this->item->id,
                'type' => 'out',
                'reference_no' => 'SJ-2026-001',
                'quantity' => 4,
                'date' => '2026-01-11',
            ])
            ->assertCreated()
            ->assertJsonPath('stock_after', 6);

        $this->assertSame(6, $this->item->fresh()->stock_current);
    }

    /**
     * ALUR 4: Peringatan Stok Minimum (Low Stock)
     */
    public function test_alur_4_low_stock_detection(): void
    {
        // Keluarkan lagi 2 barang -> stok menjadi 4 (di bawah stock_min 5)
        $this->actingAs($this->gudang)
            ->postJson('/api/transactions', [
                'item_id' => $this->item->id,
                'type' => 'out',
                'quantity' => 6,
                'date' => '2026-01-12',
            ])
            ->assertCreated();

        $this->assertSame(4, $this->item->fresh()->stock_current);

        // Periksa API barang dengan filter low_stock
        $response = $this->actingAs($this->gudang)
            ->getJson('/api/items?low_stock=1')
            ->assertOk();

        $this->assertCount(1, $response->json('data'));
        $this->assertSame($this->item->id, $response->json('data.0.id'));
    }

    /**
     * ALUR 5: Stock Opname & Penyesuaian Fisik
     */
    public function test_alur_5_stock_opname_adjustment(): void
    {
        // Hitung fisik menemukan 12 barang (stok sistem saat ini 10)
        $this->actingAs($this->gudang)
            ->postJson('/api/transactions', [
                'item_id' => $this->item->id,
                'type' => 'opname',
                'reference_no' => 'BA-OPN-2026-01',
                'quantity' => 12,
                'date' => '2026-01-15',
                'notes' => 'Hitung fisik triwulan 1',
            ])
            ->assertCreated()
            ->assertJsonPath('stock_before', 10)
            ->assertJsonPath('stock_after', 12);

        $this->assertSame(12, $this->item->fresh()->stock_current);

        $this->assertDatabaseHas('activity_logs', [
            'item_id' => $this->item->id,
            'action' => 'opname',
        ]);
    }

    /**
     * ALUR 6: Laporan Transaksi, Kartu Stok, dan Ekspor CSV
     */
    public function test_alur_6_reporting_and_csv_export(): void
    {
        // Buat mutasi transaksi
        $this->actingAs($this->gudang)
            ->postJson('/api/transactions', [
                'item_id' => $this->item->id,
                'type' => 'in',
                'reference_no' => 'REF-DOC-123',
                'quantity' => 5,
                'date' => '2026-01-20',
            ])
            ->assertCreated();

        // 1. Manajer dapat memfilter laporan berdasarkan No. Referensi
        $resFilter = $this->actingAs($this->manajer)
            ->getJson('/api/reports?reference_no=REF-DOC-123')
            ->assertOk();
        $this->assertCount(1, $resFilter->json('data'));
        $this->assertSame('REF-DOC-123', $resFilter->json('data.0.reference_no'));

        // 2. Filter kartu stok per barang
        $resCard = $this->actingAs($this->manajer)
            ->getJson("/api/reports?item_id={$this->item->id}")
            ->assertOk();
        $this->assertGreaterThanOrEqual(1, count($resCard->json('data')));

        // 3. Ekspor CSV
        $export = $this->actingAs($this->manajer)
            ->get('/api/reports/export?reference_no=REF-DOC-123')
            ->assertOk();
        $this->assertStringContainsString('text/csv', $export->headers->get('content-type'));
    }

    /**
     * ALUR 7: Backup Database Otomatis
     */
    public function test_alur_7_automated_database_backup(): void
    {
        $exitCode = Artisan::call('backup:database');
        $this->assertSame(0, $exitCode);
    }
}
