<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Product;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;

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

        // filter by SKU
        if ($sku = $request->get('sku')) {
            $query->where('sku', 'like', "%{$sku}%");
        }

        // filter by category_id (exact)
        if (!is_null($request->get('category_id')) && $request->get('category_id') !== '') {
            $query->where('category_id', $request->get('category_id'));
        }

        // filter by active status
        if (!is_null($request->get('is_active')) && $request->get('is_active') !== '') {
            $query->where('is_active', (int) $request->get('is_active'));
        }

        // price range filters
        if (!is_null($request->get('min_price'))) {
            $query->where('price', '>=', $request->get('min_price'));
        }

        if (!is_null($request->get('max_price'))) {
            $query->where('price', '<=', $request->get('max_price'));
        }

        // Default to newest first
        $sortField = $request->get('sortField', 'created_at');
        $sortOrder = $request->get('sortOrder', 'desc');
        $query->orderBy($sortField, $sortOrder);

        $products = $query->get()->map(function ($product) {
            return [
                'id' => $product->id,
                'name' => $product->name,
                'product_image' => $product->product_image,
                'sku' => $product->sku,
                'description' => $product->description,
                'price' => $product->price,
                'stock' => $product->stock,
                'is_active' => $product->is_active,
                'category' => $product->category ? $product->category->name : '',
                'added' => $product->created_at?->toDateTimeString(),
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

        $ids = $request->input('ids', []);

        try {
            DB::beginTransaction();

            $force = (bool) $request->input('force', false);

            if ($force) {
                // permanently delete
                $deletedCount = Product::whereIn('id', $ids)->withTrashed()->forceDelete();
            } else {
                // soft delete
                $deletedCount = Product::whereIn('id', $ids)->delete();
            }

            DB::commit();

            return response()->json([
                'message' => "$deletedCount product(s) deleted successfully.",
                'deleted' => $deletedCount,
            ], 200);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Failed to delete products', ['ids' => $ids, 'error' => $e->getMessage()]);

            return response()->json([
                'message' => 'Failed to delete products.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    public function update(Request $request, Product $product)
    {
        $request->validate(
            [
                'product_image' => 'nullable|image|mimes:jpg,jpeg,png,gif|max:2048',
                'name' => [
                    'required',
                    'string',
                    'max:255',
                    Rule::unique('products', 'name')->ignore($product->id),
                ],
                'sku' => [
                    'nullable',
                    'string',
                    'max:255',
                    Rule::unique('products', 'sku')
                        ->ignore($product->id)
                        ->where(function ($query) {
                            $query->where('sku', '!=', 'N/A');
                        }),
                ],
                'description' => 'nullable|string',
                'price' => 'required|numeric|min:0',
                'is_active' => 'boolean',
                'category_id' => 'required|integer|exists:categories,id',
            ],
            [],
            [
                'category_id' => 'category',
            ]
        );

        try {
            $product->fill($request->only(['name', 'sku', 'description', 'price', 'is_active', 'category_id']));

            if ($request->hasFile('product_image')) {
                $path = $request->file('product_image')->store('products', 'public');
                $product->product_image = $path;
            }
            $product->save();

            return response()->json([
                'message' => 'Product updated successfully.',
                'product' => $product
            ], 200);
        } catch (\Exception $e) {
            Log::error('Failed to update product', [
                'id' => $product->id,
                'error' => $e->getMessage()
            ]);
            return response()->json([
                'message' => 'Failed to update product.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Store a newly created product.
     */
    public function store(Request $request)
    {
        $request->validate(
            [
                'product_image' => 'nullable|image|mimes:jpg,jpeg,png,gif|max:2048',
                'name' => 'required|string|max:255|unique:products,name',
                'sku' => [
                    'nullable',
                    'string',
                    'max:255',
                    Rule::unique('products', 'sku')
                        ->where(function ($query) {
                            $query->where('sku', '!=', 'N/A');
                        }),
                ],
                'description' => 'nullable|string',
                'price' => 'required|numeric|min:0',
                'stock' => 'nullable|integer|min:0',
                'is_active' => 'boolean',
                'category_id' => 'required|integer|exists:categories,id',
            ],
            [],
            [
                'category_id' => 'category',
            ]
        );

        try {
            $product = new Product($request->only([
                'name',
                'sku',
                'description',
                'price',
                'stock',
                'is_active',
                'category_id'
            ]));

            if ($request->hasFile('product_image')) {
                $path = $request->file('product_image')->store('products', 'public');
                $product->product_image = $path;
            }

            $product->save();

            return response()->json([
                'message' => 'Product created successfully.',
                'product' => $product
            ], 201);
        } catch (\Exception $e) {
            Log::error('Failed to create product', [
                'error' => $e->getMessage(),
                'input' => $request->all()
            ]);
            return response()->json([
                'message' => 'Failed to create product.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

}
