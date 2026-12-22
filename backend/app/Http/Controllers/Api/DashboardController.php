<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Item;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $year = $request->query('year', date('Y'));
        
        $totalItems = Item::count();
        
        $items = DB::table('items')
            ->selectRaw("
                COUNT(*) as total,
                SUM(CASE WHEN stock_current > stock_min THEN 1 ELSE 0 END) as safe_count,
                SUM(CASE WHEN stock_current <= stock_min AND stock_current > 0 THEN 1 ELSE 0 END) as low_count,
                SUM(CASE WHEN stock_current <= 0 THEN 1 ELSE 0 END) as out_count
            ")->first();

        $stockStatus = [
            'safe' => $totalItems > 0 ? round(($items->safe_count / $totalItems) * 100) : 0,
            'low' => $totalItems > 0 ? round(($items->low_count / $totalItems) * 100) : 0,
            'out' => $totalItems > 0 ? round(($items->out_count / $totalItems) * 100) : 0,
        ];

        // Tren bulanan untuk tahun yang dipilih
        $monthlyStats = Transaction::selectRaw("
                MONTH(date) as month,
                SUM(CASE WHEN type = 'in' THEN quantity ELSE 0 END) as total_in,
                SUM(CASE WHEN type = 'out' THEN quantity ELSE 0 END) as total_out
            ")
            ->whereYear('date', $year)
            ->groupBy('month')
            ->orderBy('month', 'asc')
            ->get();

        $monthlyTrends = [];
        $monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        
        for ($i = 1; $i <= 12; $i++) {
            $monthlyTrends[] = [
                'month' => $monthNames[$i - 1],
                'in' => 0,
                'out' => 0
            ];
        }
        
        foreach ($monthlyStats as $stat) {
            $index = $stat->month - 1;
            if (isset($monthlyTrends[$index])) {
                $monthlyTrends[$index]['in'] = (int) $stat->total_in;
                $monthlyTrends[$index]['out'] = (int) $stat->total_out;
            }
        }

        return response()->json([
            'total_items' => $totalItems,
            'low_stock_items' => Item::with('category:id,name')
                ->whereColumn('stock_current', '<=', 'stock_min')
                ->orderBy('name')
                ->limit(10)
                ->get(['id', 'name', 'sku', 'unit', 'stock_current', 'stock_min', 'category_id']),
            'stock_in_today' => (int) Transaction::where('type', 'in')->whereDate('date', today())->sum('quantity'),
            'stock_out_today' => (int) Transaction::where('type', 'out')->whereDate('date', today())->sum('quantity'),
            'recent_activity' => ActivityLog::with('user:id,name')
                ->latest()
                ->limit(10)
                ->get(),
            'stock_status' => $stockStatus,
            'monthly_trends' => $monthlyTrends,
            'available_years' => Transaction::selectRaw('YEAR(date) as year')->distinct()->orderBy('year', 'desc')->pluck('year')
        ]);
    }
}
