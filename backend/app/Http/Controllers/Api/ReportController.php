<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Response;

class ReportController extends Controller
{
    public function index(Request $request)
    {
        $request->validate([
            'from' => ['nullable', 'date'],
            'to' => ['nullable', 'date'],
            'type' => ['nullable', 'in:in,out,opname'],
        ]);

        return Transaction::with(['item:id,name,sku,unit', 'user:id,name'])
            ->when($request->type, fn ($q, $type) => $q->where('type', $type))
            ->when($request->from, fn ($q, $date) => $q->whereDate('date', '>=', $date))
            ->when($request->to, fn ($q, $date) => $q->whereDate('date', '<=', $date))
            ->orderBy('date')
            ->orderBy('id')
            ->paginate(50);
    }

    public function exportCsv(Request $request)
    {
        $rows = Transaction::with(['item:id,name,sku,unit', 'user:id,name'])
            ->when($request->type, fn ($q, $type) => $q->where('type', $type))
            ->when($request->from, fn ($q, $date) => $q->whereDate('date', '>=', $date))
            ->when($request->to, fn ($q, $date) => $q->whereDate('date', '<=', $date))
            ->orderBy('date')
            ->get();

        $callback = function () use ($rows) {
            $out = fopen('php://output', 'w');
            fputcsv($out, ['Tanggal', 'SKU', 'Barang', 'Jenis', 'Jumlah', 'Stok Awal', 'Stok Akhir', 'Petugas', 'Catatan']);

            foreach ($rows as $row) {
                fputcsv($out, [
                    $row->date->format('Y-m-d'),
                    $row->item?->sku,
                    $row->item?->name,
                    $row->type,
                    $row->quantity,
                    $row->stock_before,
                    $row->stock_after,
                    $row->user?->name,
                    $row->notes,
                ]);
            }

            fclose($out);
        };

        return Response::streamDownload($callback, 'laporan-transaksi.csv', [
            'Content-Type' => 'text/csv',
        ]);
    }
}
