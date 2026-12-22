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
            ->when($request->reference_no, fn ($q, $ref) => $q->where('reference_no', 'like', "%{$ref}%"))
            ->when($request->from, fn ($q, $date) => $q->whereDate('date', '>=', $date))
            ->when($request->to, fn ($q, $date) => $q->whereDate('date', '<=', $date))
            ->latest('date')
            ->latest('id');

        return $query->paginate(min((int) $request->input('per_page', 15), 100));
    }

    public function store(Request $request)
    {
        $userRole = $request->user()->role;
        if ($userRole === 'staf_pembelian' && $request->type !== 'in') {
            return response()->json([
                'message' => 'Staf Pembelian hanya diizinkan mencatat transaksi barang masuk.',
            ], 403);
        }

        if ($userRole === 'manajer') {
            return response()->json([
                'message' => 'Manajer hanya memiliki akses melihat data dan laporan.',
            ], 403);
        }

        $data = $request->validate([
            'item_id' => ['required', 'exists:items,id'],
            'type' => ['required', 'in:in,out,opname'],
            'reference_no' => ['nullable', 'string', 'max:100'],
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

            $referenceNo = trim((string) ($data['reference_no'] ?? ''));
            if ($referenceNo === '') {
                $referenceNo = $this->generateReferenceNo($data['type'], $data['date']);
            }
            $data['reference_no'] = $referenceNo;

            $transaction = Transaction::create([
                ...$data,
                'user_id' => $request->user()->id,
                'stock_before' => $before,
                'stock_after' => $after,
            ]);

            $refInfo = " [Ref: {$referenceNo}]";
            if ($data['type'] === 'opname') {
                $diff = $data['quantity'] - $before;
                $diffStr = ($diff >= 0 ? "+{$diff}" : "{$diff}");
                $desc = "Opname {$item->name}: fisik {$data['quantity']}, sistem {$before} (selisih {$diffStr}){$refInfo}";
            } else {
                $desc = "Stok {$item->name}: {$before} -> {$after} ({$data['type']}){$refInfo}";
            }

            ActivityLog::create([
                'user_id' => $request->user()->id,
                'item_id' => $item->id,
                'action' => $data['type'],
                'description' => $desc,
            ]);

            return $transaction;
        });

        return response()->json($transaction->load('item:id,name,sku,unit'), 201);
    }

    private function generateReferenceNo(string $type, string $date): string
    {
        $prefix = match ($type) {
            'in' => 'IN',
            'out' => 'OUT',
            'opname' => 'OPN',
        };

        $datePart = date('Ymd', strtotime($date));
        $basePrefix = "{$prefix}-{$datePart}-";

        $lastRef = Transaction::where('reference_no', 'like', "{$basePrefix}%")
            ->lockForUpdate()
            ->orderByDesc('reference_no')
            ->value('reference_no');

        $nextSeq = 1;
        if ($lastRef && preg_match('/-(\d+)$/', $lastRef, $matches)) {
            $nextSeq = ((int) $matches[1]) + 1;
        }

        return $basePrefix . str_pad((string) $nextSeq, 4, '0', STR_PAD_LEFT);
    }
}
