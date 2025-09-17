<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Product;

class ProductController extends Controller
{
    /**
     * Delete multiple products.
     */
    public function index(Request $request)
    {
        $query = Product::with('category');

        if ($search = $request->get('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('sku', 'like', "%{$search}%");
            });
        }

        if ($categoryName = $request->get('category')) {
            $query->whereHas('category', function ($q) use ($categoryName) {
                $q->where('name', 'like', "%{$categoryName}%");
            });
        }

        $sortField = $request->get('sortField', 'id');
        $sortOrder = $request->get('sortOrder', 'asc');
        $query->orderBy($sortField, $sortOrder);

        $products = $query->get()->map(function ($product) {
            return [
                'id' => $product->id,
                'name' => $product->name,
                'sku' => $product->sku,
                'description' => $product->description,
                'price' => $product->price,
                'stock' => $product->stock,
                'is_active' => $product->is_active,
                'category' => $product->category ? $product->category->name : '',
            ];
        });

        return response()->json([
            'data' => $products,
            'total' => $query->count(),
        ]);
    }

    public function deleteMultiple(Request $request)
    {
        // Validate input
        $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'integer|exists:products,id',
        ]);

        // Delete products
        $deletedCount = Product::whereIn('id', $request->ids)->delete();

        return response()->json([
            'message' => "$deletedCount product(s) deleted successfully."
        ]);
    }
}
