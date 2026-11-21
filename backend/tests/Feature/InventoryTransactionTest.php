<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Item;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class InventoryTransactionTest extends TestCase
{
    use RefreshDatabase;

    private function item(int $stock = 10): Item
    {
        $category = Category::create(['name' => 'Material']);

        return Item::create([
            'category_id' => $category->id,
            'name' => 'Semen 50kg',
            'sku' => 'BRG-001',
            'unit' => 'sak',
            'stock_current' => $stock,
            'stock_min' => 5,
        ]);
    }

    public function test_stock_in_increases_stock_and_writes_activity_log(): void
    {
        $user = User::factory()->create(['role' => 'admin_gudang']);
        $item = $this->item(10);

        $this->actingAs($user)
            ->postJson('/api/transactions', [
                'item_id' => $item->id,
                'type' => 'in',
                'quantity' => 5,
                'date' => '2026-01-01',
            ])
            ->assertCreated();

        $this->assertSame(15, $item->fresh()->stock_current);
        $this->assertDatabaseHas('activity_logs', ['user_id' => $user->id, 'item_id' => $item->id]);
    }

    public function test_stock_out_decreases_stock(): void
    {
        $user = User::factory()->create(['role' => 'admin_gudang']);
        $item = $this->item(10);

        $this->actingAs($user)
            ->postJson('/api/transactions', [
                'item_id' => $item->id,
                'type' => 'out',
                'quantity' => 4,
                'date' => '2026-01-01',
            ])
            ->assertCreated();

        $this->assertSame(6, $item->fresh()->stock_current);
    }

    public function test_stock_out_rejected_when_quantity_exceeds_stock(): void
    {
        $user = User::factory()->create(['role' => 'admin_gudang']);
        $item = $this->item(5);

        $this->actingAs($user)
            ->postJson('/api/transactions', [
                'item_id' => $item->id,
                'type' => 'out',
                'quantity' => 6,
                'date' => '2026-01-01',
            ])
            ->assertStatus(422);

        $this->assertSame(5, $item->fresh()->stock_current);
        $this->assertDatabaseCount('transactions', 0);
    }

    public function test_stock_out_allowed_when_quantity_equals_stock(): void
    {
        $user = User::factory()->create(['role' => 'admin_gudang']);
        $item = $this->item(5);

        $this->actingAs($user)
            ->postJson('/api/transactions', [
                'item_id' => $item->id,
                'type' => 'out',
                'quantity' => 5,
                'date' => '2026-01-01',
            ])
            ->assertCreated();

        $this->assertSame(0, $item->fresh()->stock_current);
    }

    public function test_stock_out_rejected_when_quantity_is_zero(): void
    {
        $user = User::factory()->create(['role' => 'admin_gudang']);
        $item = $this->item(5);

        $this->actingAs($user)
            ->postJson('/api/transactions', [
                'item_id' => $item->id,
                'type' => 'out',
                'quantity' => 0,
                'date' => '2026-01-01',
            ])
            ->assertStatus(422);

        $this->assertSame(5, $item->fresh()->stock_current);
    }

    public function test_opname_can_set_stock_to_zero(): void
    {
        $user = User::factory()->create(['role' => 'admin_gudang']);
        $item = $this->item(7);

        $this->actingAs($user)
            ->postJson('/api/transactions', [
                'item_id' => $item->id,
                'type' => 'opname',
                'quantity' => 0,
                'date' => '2026-01-01',
            ])
            ->assertCreated();

        $this->assertSame(0, $item->fresh()->stock_current);
    }

    public function test_guest_cannot_create_transaction(): void
    {
        $item = $this->item(5);

        $this->postJson('/api/transactions', [
            'item_id' => $item->id,
            'type' => 'in',
            'quantity' => 1,
            'date' => '2026-01-01',
        ])->assertUnauthorized();
    }

    public function test_non_admin_cannot_manage_users(): void
    {
        $user = User::factory()->create(['role' => 'staf_pembelian']);

        $this->actingAs($user)->getJson('/api/users')->assertForbidden();
    }

    public function test_admin_can_list_users(): void
    {
        $user = User::factory()->create(['role' => 'administrator']);

        $this->actingAs($user)->getJson('/api/users')->assertOk();
    }

    public function test_login_returns_token_for_valid_credentials(): void
    {
        $user = User::factory()->create([
            'email' => 'admin@inventory.test',
            'password' => bcrypt('password'),
            'role' => 'administrator',
        ]);

        $this->postJson('/api/login', [
            'email' => 'admin@inventory.test',
            'password' => 'password',
        ])->assertOk()->assertJsonStructure(['token', 'user' => ['id', 'name', 'role']]);
    }

    public function test_login_rejected_for_wrong_password(): void
    {
        User::factory()->create([
            'email' => 'admin@inventory.test',
            'password' => bcrypt('password'),
        ]);

        $this->postJson('/api/login', [
            'email' => 'admin@inventory.test',
            'password' => 'salah',
        ])->assertStatus(422);
    }
}
