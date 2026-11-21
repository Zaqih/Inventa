<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Item;
use App\Models\Transaction;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index()
    {
        return response()->json([
            'total_items' => Item::count(),
            'low_stock_items' => Item::with('category:id,name')
                ->whereColumn('stock_current', '<=', 'stock_min')
                ->orderBy('name')
                ->get(['id', 'name', 'sku', 'unit', 'stock_current', 'stock_min', 'category_id']),
            'stock_in_today' => (int) Transaction::where('type', 'in')->whereDate('date', today())->sum('quantity'),
            'stock_out_today' => (int) Transaction::where('type', 'out')->whereDate('date', today())->sum('quantity'),
            'recent_activity' => ActivityLog::with('user:id,name')
                ->latest()
                ->limit(10)
                ->get(),
        ]);
    }
}
