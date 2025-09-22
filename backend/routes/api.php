<?php

use Illuminate\Http\Request;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\TransactionController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\TransactionController as ControllersTransactionController;

// authentikasi
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
});

Route::middleware('auth:sanctum')->get('/users/me', function (Request $request) {
    return response()->json(['user' => $request->user()]);
});


// User CRUD (hanya bisa diakses admin)

    Route::get('/users', [AuthController::class, 'index']);
    Route::get('/users/{id}', [AuthController::class, 'show']);
    Route::post('/users', [AuthController::class, 'store']);
    Route::put('/users/{id}', [AuthController::class, 'update']);
    Route::delete('/users/{id}', [AuthController::class, 'destroy']);


    // pproduct api
    Route::get('/products', [ProductController::class, 'index']);
    Route::post('/products', [ProductController::class, 'store']);
    Route::get('/products/{id}', [ProductController::class, 'show']);
    Route::put('/products/{id}', [ProductController::class, 'update']);
    Route::delete('/products/{id}', [ProductController::class, 'destroy']);

    // category api
    Route::get('categories', [CategoryController::class, 'index']);      // List semua kategori
    Route::post('categories', [CategoryController::class, 'store']);     // Tambah kategori baru
    Route::get('categories/{id}', [CategoryController::class, 'show']);  // Detail kategori
    Route::put('categories/{id}', [CategoryController::class, 'update']); // Update kategori
    Route::delete('categories/{id}', [CategoryController::class, 'destroy']); // Hapus kategori

    // transaction api
    Route::post('/transactions', [TransactionController::class, 'store']);
    Route::get('/transactions', [TransactionController::class, 'index']);

