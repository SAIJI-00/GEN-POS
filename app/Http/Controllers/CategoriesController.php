<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Category;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class CategoriesController extends Controller
{
    /**
     * Return categories for DataGrid (JSON)
     */
    public function index(Request $request)
    {
        $query = Category::query();

        if ($search = $request->get('search')) {
            $query->where('name', 'like', "%{$search}%");
        }

        // filter by created_at date range
        if ($from = $request->get('added_from')) {
            $query->whereDate('created_at', '>=', $from);
        }

        if ($to = $request->get('added_to')) {
            $query->whereDate('created_at', '<=', $to);
        }

        // Default sort
        $sortField = $request->get('sortField', 'created_at');
        $sortOrder = $request->get('sortOrder', 'desc');
        $query->orderBy($sortField, $sortOrder);

        $categories = $query->get()->map(function ($cat) {
            return [
                'id' => $cat->id,
                'name' => $cat->name,
                'description' => $cat->description,
                'added' => $cat->created_at?->toDateTimeString(),
            ];
        });

        return response()->json([
            'data' => $categories,
            'total' => $query->count(),
        ]);
    }

    /**
     * Store a new category
     */
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255|unique:categories,name',
            'description' => 'nullable|string',
        ]);

        try {
            $category = Category::create($request->only(['name', 'description']));
            return response()->json(['message' => 'Category created successfully.', 'category' => $category], 201);
        } catch (\Exception $e) {
            Log::error('Failed to create category', ['error' => $e->getMessage(), 'input' => $request->all()]);
            return response()->json(['message' => 'Failed to create category.', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Update an existing category
     */
    public function update(Request $request, Category $category)
    {
        $request->validate([
            'name' => 'required|string|max:255|unique:categories,name,' . $category->id,
            'description' => 'nullable|string',
        ]);

        try {
            $category->fill($request->only(['name', 'description']));
            $category->save();
            return response()->json(['message' => 'Category updated successfully.', 'category' => $category], 200);
        } catch (\Exception $e) {
            Log::error('Failed to update category', ['id' => $category->id, 'error' => $e->getMessage()]);
            return response()->json(['message' => 'Failed to update category.', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Delete multiple categories (soft or force)
     */
    public function deleteMultiple(Request $request)
    {
        $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'integer|exists:categories,id',
        ]);

        $ids = $request->input('ids', []);

        try {
            DB::beginTransaction();

            $force = (bool) $request->input('force', false);

            if ($force) {
                $deletedCount = Category::whereIn('id', $ids)->withTrashed()->forceDelete();
            } else {
                $deletedCount = Category::whereIn('id', $ids)->delete();
            }

            DB::commit();

            return response()->json(['message' => "$deletedCount category(s) deleted successfully.", 'deleted' => $deletedCount], 200);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Failed to delete categories', ['ids' => $ids, 'error' => $e->getMessage()]);
            return response()->json(['message' => 'Failed to delete categories.', 'error' => $e->getMessage()], 500);
        }
    }
}
