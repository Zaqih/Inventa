<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\ItemController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\SupplierController;
use App\Http\Controllers\Api\TransactionController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/dashboard', [DashboardController::class, 'index']);

    // Master Kategori
    Route::get('/categories', [CategoryController::class, 'index']);
    Route::middleware('role:administrator,admin_gudang')->group(function () {
        Route::post('/categories', [CategoryController::class, 'store']);
        Route::put('/categories/{category}', [CategoryController::class, 'update']);
        Route::delete('/categories/{category}', [CategoryController::class, 'destroy']);
    });

    // Master Pemasok
    Route::get('/suppliers', [SupplierController::class, 'index']);
    Route::middleware('role:administrator,admin_gudang,staf_pembelian')->group(function () {
        Route::post('/suppliers', [SupplierController::class, 'store']);
        Route::put('/suppliers/{supplier}', [SupplierController::class, 'update']);
        Route::delete('/suppliers/{supplier}', [SupplierController::class, 'destroy']);
    });

    // Master Barang
    Route::get('/items', [ItemController::class, 'index']);
    Route::get('/items/{item}', [ItemController::class, 'show']);
    Route::middleware('role:administrator,admin_gudang')->group(function () {
        Route::post('/items', [ItemController::class, 'store']);
        Route::put('/items/{item}', [ItemController::class, 'update']);
        Route::delete('/items/{item}', [ItemController::class, 'destroy']);
    });

    // Transaksi Inventori
    Route::get('/transactions', [TransactionController::class, 'index']);
    Route::middleware('role:administrator,admin_gudang,staf_pembelian')->group(function () {
        Route::post('/transactions', [TransactionController::class, 'store']);
    });

    // Laporan
    Route::middleware('role:administrator,admin_gudang,manajer')->group(function () {
        Route::get('/reports', [ReportController::class, 'index']);
        Route::get('/reports/export', [ReportController::class, 'exportCsv']);
    });

    Route::middleware('role:administrator')->group(function () {
        Route::apiResource('users', UserController::class)->except('show');
    });
});
