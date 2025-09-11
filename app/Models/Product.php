<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\Category;
use App\Models\User;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'sku',
        'description',
        'price',
        'stock',
        'is_active',
        'category_id',
        'created_by',
        'updated_by',
    ];

    // 🔹 Relationships

    // Each product belongs to a category
    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    // The user who created the product
    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    // The user who last updated the product
    public function updater()
    {
        return $this->belongsTo(User::class, 'updated_by');
    }
}
