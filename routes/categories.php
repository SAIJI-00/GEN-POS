<?php

use App\Http\Controllers\CategoriesController;

Route::get('/api/categories', [CategoriesController::class, 'index']);
