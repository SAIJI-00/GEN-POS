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

        if ($category = $request->get('category')) {
            $query->where('category_id', $category);
        }

        $sortField = $request->get('sortField', 'id');
        $sortOrder = $request->get('sortOrder', 'asc');
        $query->orderBy($sortField, $sortOrder);

        return response()->json([
            'data' => $query->get(),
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
