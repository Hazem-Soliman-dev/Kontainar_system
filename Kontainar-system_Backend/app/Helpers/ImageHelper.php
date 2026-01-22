<?php

namespace App\Helpers;

class ImageHelper
{
    /**
     * Convert image path/URL to full URL
     * Handles localhost URLs and converts them to APP_URL
     * Handles base64 data URLs properly
     *
     * @param string|null $image
     * @return string|null
     */
    public static function getImageUrl(?string $image): ?string
    {
        if (!$image) {
            return null;
        }

        // base64
        if (str_starts_with($image, 'data:image/')) {
            return $image;
        }

        // full url
        if (filter_var($image, FILTER_VALIDATE_URL)) {
            return $image;
        }

        $appUrl = rtrim(config('app.url'), '/');

        // لو جاية بـ storage/ بالفعل
        if (str_starts_with($image, 'storage/')) {
            return $appUrl . '/' . $image;
        }

        // الافتراضي: محفوظة في storage/app/public
        return $appUrl . '/storage/' . ltrim($image, '/');
    }


    /**
     * Process array of images (for products with multiple images)
     *
     * @param array|null $images
     * @return array|null
     */
    public static function processImageArray(?array $images): ?array
    {
        if (!$images || !is_array($images)) {
            return null;
        }

        return array_map(function ($image) {
            if (is_string($image)) {
                return self::getImageUrl($image);
            }
            return $image;
        }, $images);
    }
}
