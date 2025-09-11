<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Str;
use App\Models\Product;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        for ($i = 1; $i <= 50; $i++) {
            Product::create([
                'name' => 'Product ' . $i,
                'sku' => strtoupper(Str::random(8)),
                'description' => 'This is a description for Product ' . $i,
                'price' => rand(100, 1000),
                'stock' => rand(0, 100),
                'is_active' => rand(0, 1),
                'category_id' => rand(1, 5),
                'created_by' => 1,
                'updated_by' => 1,
            ]);
        }
    }
}
