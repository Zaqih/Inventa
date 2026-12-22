<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Item;
use Illuminate\Http\Request;

class ItemController extends Controller
{
    public function index(Request $request)
    {
        $query = Item::with(['category:id,name', 'supplier:id,name'])
            ->when($request->search, function ($q, $search) {
                $q->where(fn ($q) => $q
                    ->where('name', 'like', "%{$search}%")
                    ->orWhere('sku', 'like', "%{$search}%"));
            })
            ->when($request->category_id, fn ($q, $id) => $q->where('category_id', $id))
            ->when($request->low_stock, fn ($q) => $q->whereColumn('stock_current', '<=', 'stock_min'))
            ->orderBy('name');

        return $query->paginate(min((int) $request->input('per_page', 15), 100));
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'sku' => ['nullable', 'string', 'max:50', 'unique:items,sku'],
            'unit' => ['required', 'string', 'max:20'],
            'category_id' => ['nullable', 'exists:categories,id'],
            'supplier_id' => ['nullable', 'exists:suppliers,id'],
            'stock_current' => ['nullable', 'integer', 'min:0'],
            'stock_min' => ['nullable', 'integer', 'min:0'],
        ]);

        return response()->json(Item::create($data)->load('category:id,name', 'supplier:id,name'), 201);
    }

    public function show(Item $item)
    {
        return $item->load('category:id,name', 'supplier:id,name');
    }

    public function update(Request $request, Item $item)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'sku' => ['required', 'string', 'max:50', 'unique:items,sku,'.$item->id],
            'unit' => ['required', 'string', 'max:20'],
            'category_id' => ['nullable', 'exists:categories,id'],
            'supplier_id' => ['nullable', 'exists:suppliers,id'],
            'stock_min' => ['nullable', 'integer', 'min:0'],
        ]);

        $item->update($data);

        return $item->load('category:id,name', 'supplier:id,name');
    }

    public function destroy(Item $item)
    {
        if ($item->transactions()->exists()) {
            return response()->json([
                'message' => 'Barang memiliki riwayat transaksi sehingga tidak dapat dihapus.',
            ], 422);
        }

        $item->delete();

        return response()->json(['message' => 'Barang dihapus.']);
    }
}
