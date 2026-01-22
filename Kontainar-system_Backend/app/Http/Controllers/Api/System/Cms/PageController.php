<?php

namespace App\Http\Controllers\Api\System\Cms;

use App\Http\Controllers\Controller;
use App\Models\Page;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class PageController extends Controller
{
    /**
     * Get all pages (for admin)
     */
    public function index(Request $request): JsonResponse
    {
        $query = Page::query();

        // Filter by type if provided
        if ($request->has('type')) {
            $query->where('type', $request->type);
        }

        // Filter by published status
        if ($request->has('published')) {
            $query->where('published', $request->boolean('published'));
        }

        // Search
        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('slug', 'like', "%{$search}%")
                    ->orWhere('type', 'like', "%{$search}%");
            });
        }

        // Pagination
        $perPage = $request->get('per_page', 15);
        $pages = $query->orderBy('sort_order')->orderBy('created_at', 'desc')->paginate($perPage);

        return response()->json([
            'data' => $pages->items(),
            'meta' => [
                'current_page' => $pages->currentPage(),
                'last_page' => $pages->lastPage(),
                'per_page' => $pages->perPage(),
                'total' => $pages->total(),
            ],
        ]);
    }

    /**
     * Get page by type (for admin - includes unpublished)
     */
    public function getByType(string $type): JsonResponse
    {
        $page = Page::where('type', $type)->first();

        if (!$page) {
            return response()->json([
                'message' => 'الصفحة غير موجودة',
            ], 404);
        }

        return response()->json([
            'page' => [
                'id' => $page->id,
                'slug' => $page->slug,
                'type' => $page->type,
                'title' => $page->title,
                'content' => $page->content,
                'meta_title' => $page->meta_title,
                'meta_description' => $page->meta_description,
                'meta_keywords' => $page->meta_keywords,
                'published' => $page->published,
                'sort_order' => $page->sort_order,
                'settings' => $page->settings,
                'created_at' => $page->created_at,
                'updated_at' => $page->updated_at,
            ],
        ]);
    }

    /**
     * Get single page by ID
     */
    public function show(int $id): JsonResponse
    {
        $page = Page::find($id);

        if (!$page) {
            return response()->json([
                'message' => 'الصفحة غير موجودة',
            ], 404);
        }

        return response()->json([
            'page' => [
                'id' => $page->id,
                'slug' => $page->slug,
                'type' => $page->type,
                'title' => $page->title,
                'content' => $page->content,
                'meta_title' => $page->meta_title,
                'meta_description' => $page->meta_description,
                'meta_keywords' => $page->meta_keywords,
                'published' => $page->published,
                'sort_order' => $page->sort_order,
                'settings' => $page->settings,
                'created_at' => $page->created_at,
                'updated_at' => $page->updated_at,
            ],
        ]);
    }

    /**
     * Create new page
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'slug' => 'required|string|max:255|unique:pages,slug',
            'type' => 'required|string|max:255',
            'title' => 'required|array',
            'title.ar' => 'nullable|string',
            'title.en' => 'nullable|string',
            'content' => 'nullable|array',
            'content.ar' => 'nullable|string',
            'content.en' => 'nullable|string',
            'meta_title' => 'nullable|array',
            'meta_description' => 'nullable|array',
            'meta_keywords' => 'nullable|array',
            'published' => 'boolean',
            'sort_order' => 'integer',
            'settings' => 'nullable|array',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'بيانات غير صحيحة',
                'errors' => $validator->errors(),
            ], 422);
        }

        $page = Page::create($request->all());

        return response()->json([
            'message' => 'تم إنشاء الصفحة بنجاح',
            'page' => $page,
        ], 201);
    }

    /**
     * Update page
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $page = Page::find($id);

        if (!$page) {
            return response()->json([
                'message' => 'الصفحة غير موجودة',
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'slug' => 'sometimes|string|max:255|unique:pages,slug,' . $id,
            'type' => 'sometimes|string|max:255',
            'title' => 'sometimes|array',
            'title.ar' => 'nullable|string',
            'title.en' => 'nullable|string',
            'content' => 'nullable|array',
            'content.ar' => 'nullable|string',
            'content.en' => 'nullable|string',
            'meta_title' => 'nullable|array',
            'meta_description' => 'nullable|array',
            'meta_keywords' => 'nullable|array',
            'published' => 'boolean',
            'sort_order' => 'integer',
            'settings' => 'nullable|array',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'بيانات غير صحيحة',
                'errors' => $validator->errors(),
            ], 422);
        }

        $page->update($request->all());
        $page->refresh();

        return response()->json([
            'message' => 'تم تحديث الصفحة بنجاح',
            'page' => [
                'id' => $page->id,
                'slug' => $page->slug,
                'type' => $page->type,
                'title' => $page->title,
                'content' => $page->content,
                'meta_title' => $page->meta_title,
                'meta_description' => $page->meta_description,
                'meta_keywords' => $page->meta_keywords,
                'published' => $page->published,
                'sort_order' => $page->sort_order,
                'settings' => $page->settings,
                'updated_at' => $page->updated_at,
            ],
        ]);
    }

    /**
     * Update page by type (convenience method)
     */
    public function updateByType(Request $request, string $type): JsonResponse
    {
        $page = Page::where('type', $type)->first();

        if (!$page) {
            // Create if doesn't exist
            $validator = Validator::make($request->all(), [
                'title' => 'required|array',
                'title.ar' => 'nullable|string',
                'title.en' => 'nullable|string',
                'content' => 'nullable|array',
                'content.ar' => 'nullable|string',
                'content.en' => 'nullable|string',
                'meta_title' => 'nullable|array',
                'meta_description' => 'nullable|array',
                'meta_keywords' => 'nullable|array',
                'published' => 'boolean',
                'sort_order' => 'integer',
                'settings' => 'nullable|array',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'message' => 'بيانات غير صحيحة',
                    'errors' => $validator->errors(),
                ], 422);
            }

            $page = Page::create([
                'slug' => $type,
                'type' => $type,
                ...$request->all(),
            ]);

            return response()->json([
                'message' => 'تم إنشاء الصفحة بنجاح',
                'page' => $page,
            ], 201);
        }

        // Update existing
        $validator = Validator::make($request->all(), [
            'title' => 'sometimes|array',
            'title.ar' => 'nullable|string',
            'title.en' => 'nullable|string',
            'content' => 'nullable|array',
            'content.ar' => 'nullable|string',
            'content.en' => 'nullable|string',
            'meta_title' => 'nullable|array',
            'meta_description' => 'nullable|array',
            'meta_keywords' => 'nullable|array',
            'published' => 'boolean',
            'sort_order' => 'integer',
            'settings' => 'nullable|array',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'بيانات غير صحيحة',
                'errors' => $validator->errors(),
            ], 422);
        }

        $page->update($request->all());
        $page->refresh();

        return response()->json([
            'message' => 'تم تحديث الصفحة بنجاح',
            'page' => [
                'id' => $page->id,
                'slug' => $page->slug,
                'type' => $page->type,
                'title' => $page->title,
                'content' => $page->content,
                'meta_title' => $page->meta_title,
                'meta_description' => $page->meta_description,
                'meta_keywords' => $page->meta_keywords,
                'published' => $page->published,
                'sort_order' => $page->sort_order,
                'settings' => $page->settings,
                'updated_at' => $page->updated_at,
            ],
        ]);
    }

    /**
     * Delete page
     */
    public function destroy(int $id): JsonResponse
    {
        $page = Page::find($id);

        if (!$page) {
            return response()->json([
                'message' => 'الصفحة غير موجودة',
            ], 404);
        }

        $page->delete();

        return response()->json([
            'message' => 'تم حذف الصفحة بنجاح',
        ]);
    }
}
