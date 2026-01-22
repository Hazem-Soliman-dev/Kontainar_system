<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Page extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'slug',
        'type',
        'title',
        'content',
        'meta_title',
        'meta_description',
        'meta_keywords',
        'published',
        'sort_order',
        'settings',
    ];

    protected $casts = [
        'title' => 'array',
        'content' => 'array',
        'meta_title' => 'array',
        'meta_description' => 'array',
        'meta_keywords' => 'array',
        'settings' => 'array',
        'published' => 'boolean',
    ];

    /**
     * Get page by slug
     */
    public static function getBySlug(string $slug): ?self
    {
        return self::where('slug', $slug)
            ->where('published', true)
            ->first();
    }

    /**
     * Get page by type
     */
    public static function getByType(string $type): ?self
    {
        return self::where('type', $type)
            ->where('published', true)
            ->first();
    }

    /**
     * Get localized title
     */
    public function getLocalizedTitle(string $locale = 'ar'): string
    {
        return $this->title[$locale] ?? $this->title['ar'] ?? $this->title['en'] ?? '';
    }

    /**
     * Get localized content
     */
    public function getLocalizedContent(string $locale = 'ar'): string
    {
        return $this->content[$locale] ?? $this->content['ar'] ?? $this->content['en'] ?? '';
    }
}
