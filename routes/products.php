<?php

use App\Http\Controllers\ProductController;
use Illuminate\Support\Facades\Route;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Product;

Route::middleware(['auth', 'verified', 'role:manager,admin'])->group(function () {
    Route::get('/api/products', [ProductController::class, 'index'])->name('api.products');
    Route::post('/products', [ProductController::class, 'store'])->name('products.store');
    Route::post('/products/delete', [ProductController::class, 'deleteMultiple'])->name('products.delete');
    Route::patch('/products/{product}', [ProductController::class, 'update'])->name('products.update');
});
