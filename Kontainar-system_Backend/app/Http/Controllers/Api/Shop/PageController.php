<?php

namespace App\Http\Controllers\Api\Shop;

use App\Http\Controllers\Controller;
use App\Models\Page;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PageController extends Controller
{
    /**
     * Get page by slug (public)
     */
    public function getBySlug(string $slug): JsonResponse
    {
        $page = Page::where('slug', $slug)
            ->where('published', true)
            ->first();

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
                'settings' => $page->settings,
            ],
        ]);
    }

    /**
     * Get page by type (public)
     */
    public function getByType(string $type): JsonResponse
    {
        $page = Page::where('type', $type)
            ->where('published', true)
            ->first();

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
                'settings' => $page->settings,
            ],
        ]);
    }
}
