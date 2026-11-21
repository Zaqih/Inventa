<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Item;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class TransactionController extends Controller
{
    public function index(Request $request)
    {
        $query = Transaction::with(['item:id,name,sku,unit', 'user:id,name'])
            ->when($request->type, fn ($q, $type) => $q->where('type', $type))
            ->when($request->item_id, fn ($q, $id) => $q->where('item_id', $id))
            ->when($request->from, fn ($q, $date) => $q->whereDate('date', '>=', $date))
            ->when($request->to, fn ($q, $date) => $q->whereDate('date', '<=', $date))
            ->latest('date')
            ->latest('id');

        return $query->paginate(15);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'item_id' => ['required', 'exists:items,id'],
            'type' => ['required', 'in:in,out,opname'],
            'quantity' => ['required', 'integer', $request->type === 'opname' ? 'min:0' : 'min:1'],
            'date' => ['required', 'date'],
            'notes' => ['nullable', 'string', 'max:255'],
        ]);

        $transaction = DB::transaction(function () use ($data, $request) {
            $item = Item::lockForUpdate()->findOrFail($data['item_id']);
            $before = $item->stock_current;

            if ($data['type'] === 'out' && $data['quantity'] > $before) {
                throw ValidationException::withMessages([
                    'quantity' => "Jumlah keluar melebihi stok tersedia (stok: {$before}).",
                ]);
            }

            $after = match ($data['type']) {
                'in' => $before + $data['quantity'],
                'out' => $before - $data['quantity'],
                'opname' => $data['quantity'],
            };

            $item->update(['stock_current' => $after]);

            $transaction = Transaction::create([
                ...$data,
                'user_id' => $request->user()->id,
                'stock_before' => $before,
                'stock_after' => $after,
            ]);

            ActivityLog::create([
                'user_id' => $request->user()->id,
                'item_id' => $item->id,
                'action' => $data['type'],
                'description' => "Stok {$item->name}: {$before} -> {$after} ({$data['type']})",
            ]);

            return $transaction;
        });

        return response()->json($transaction->load('item:id,name,sku,unit'), 201);
    }
}
