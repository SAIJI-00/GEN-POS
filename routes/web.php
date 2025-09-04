<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');
/* Product Tab */
    Route::get('product-list', function () {
        return Inertia::render('product/ProductList');
    })->name('product-list');
/* Sales POS Tab */
    Route::get('sales-pos', function () {
        return Inertia::render('SalesPOS');
    })->name('sales-pos');
/* Inventory Tab */
    Route::get('current-stock', function () {
        return Inertia::render('inventory/CurrentStock');
    })->name('current-stock');
/* Customer Tab */
    Route::get('customer-list', function () {
        return Inertia::render('customer/CustomerList');
    })->name('customer-list');
/* Report Tab */
    Route::get('daily-sales-summary', function () {
        return Inertia::render('reports/DailySalesSummary');
    })->name('daily-sales-summary');
/* Return/Refunds */
    Route::get('returns-refunds', function () {
        return Inertia::render('ReturnsRefunds');
    })->name('returns-refunds');
/* User and Roles */
    Route::get('user-list', function () {
        return Inertia::render('usersandroles/UserList');
    })->name('user-list');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
