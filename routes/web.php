<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Http\Request;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    /**
     * Common for Cashier, Manager, Admin
     */
    Route::get('sales-pos', fn () => Inertia::render('SalesPOS'))
        ->name('sales-pos')
        ->middleware('role:cashier,manager,admin');

    Route::get('returns-refunds', fn () => Inertia::render('ReturnsRefunds'))
        ->name('returns-refunds')
        ->middleware('role:cashier,manager,admin');

    /**
     * Manager + Admin Access
     */
    Route::get('dashboard', fn () => Inertia::render('dashboard'))
        ->name('dashboard')
        ->middleware('role:manager,admin');

    Route::get('product-list', fn () => Inertia::render('product/ProductList'))
        ->name('product-list')
        ->middleware('role:manager,admin');

    Route::get('categories', fn () => Inertia::render('product/Categories'))
        ->name('categories')
        ->middleware('role:manager,admin');

    Route::get('current-stock', fn () => Inertia::render('inventory/CurrentStock'))
        ->name('current-stock')
        ->middleware('role:manager,admin');

    Route::get('customer-list', fn () => Inertia::render('customer/CustomerList'))
        ->name('customer-list')
        ->middleware('role:manager,admin');

    Route::get('daily-sales-summary', fn () => Inertia::render('reports/DailySalesSummary'))
        ->name('daily-sales-summary')
        ->middleware('role:manager,admin');

    /**
     * Admin Only
     */
    Route::get('user-list', fn () => Inertia::render('usersandroles/UserList'))
        ->name('user-list')
        ->middleware('role:admin');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
require __DIR__.'/products.php';
