<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Category;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['name' => 'Electronics', 'description' => 'Electronic gadgets and devices'],
            ['name' => 'Clothing', 'description' => 'Men and Women clothing'],
            ['name' => 'Home & Kitchen', 'description' => 'Furniture and kitchen items'],
            ['name' => 'Sports', 'description' => 'Sports equipment and accessories'],
            ['name' => 'Books', 'description' => 'Educational and leisure books'],
        ];

        foreach ($categories as $cat) {
            Category::create($cat);
        }
    }
}
