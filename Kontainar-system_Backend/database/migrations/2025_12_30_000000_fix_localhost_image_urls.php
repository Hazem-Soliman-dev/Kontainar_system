<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Fix departments table - convert localhost URLs to storage paths
        DB::table('departments')->whereNotNull('image')->chunkById(100, function ($departments) {
            foreach ($departments as $dept) {
                if ($dept->image && filter_var($dept->image, FILTER_VALIDATE_URL)) {
                    // Check if it's a localhost URL
                    if (
                        strpos($dept->image, 'localhost') !== false ||
                        strpos($dept->image, '127.0.0.1') !== false ||
                        strpos($dept->image, '192.168.') !== false ||
                        strpos($dept->image, '10.0.') !== false ||
                        preg_match('/http:\/\/[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+/', $dept->image)
                    ) {
                        $parsedUrl = parse_url($dept->image);
                        $path = $parsedUrl['path'] ?? '';

                        // Extract storage path
                        if (strpos($path, '/storage/') !== false) {
                            $storagePath = str_replace('/storage/', '', $path);
                        } elseif (strpos($path, '/departments/') !== false) {
                            $storagePath = ltrim(str_replace('/departments/', 'departments/', $path), '/');
                        } elseif (strpos($path, 'departments/') !== false) {
                            $storagePath = $path;
                        } else {
                            // Just filename, add departments folder
                            $filename = basename($path);
                            $storagePath = 'departments/' . $filename;
                        }

                        // Update to use storage path only (not full URL)
                        DB::table('departments')
                            ->where('id', $dept->id)
                            ->update(['image' => $storagePath]);
                    }
                }
            }
        });

        // Fix products table - convert localhost URLs to storage paths
        DB::table('products')->whereNotNull('main_image')->chunkById(100, function ($products) {
            foreach ($products as $product) {
                if ($product->main_image && filter_var($product->main_image, FILTER_VALIDATE_URL)) {
                    // Check if it's a localhost URL
                    if (
                        strpos($product->main_image, 'localhost') !== false ||
                        strpos($product->main_image, '127.0.0.1') !== false ||
                        strpos($product->main_image, '192.168.') !== false ||
                        strpos($product->main_image, '10.0.') !== false ||
                        preg_match('/http:\/\/[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+/', $product->main_image)
                    ) {
                        $parsedUrl = parse_url($product->main_image);
                        $path = $parsedUrl['path'] ?? '';

                        // Extract storage path
                        if (strpos($path, '/storage/') !== false) {
                            $storagePath = str_replace('/storage/', '', $path);
                        } elseif (strpos($path, '/products/') !== false) {
                            $storagePath = ltrim(str_replace('/products/', 'products/', $path), '/');
                        } elseif (strpos($path, 'products/') !== false) {
                            $storagePath = $path;
                        } else {
                            // Just filename, add products folder
                            $filename = basename($path);
                            $storagePath = 'products/' . $filename;
                        }

                        // Update to use storage path only
                        DB::table('products')
                            ->where('id', $product->id)
                            ->update(['main_image' => $storagePath]);
                    }
                }
            }
        });

        // Fix products images array (JSON) - only if column exists
        if (Schema::hasColumn('products', 'images')) {
            DB::table('products')->whereNotNull('images')->chunkById(100, function ($products) {
                foreach ($products as $product) {
                    $images = json_decode($product->images, true);
                    if (is_array($images)) {
                        $updated = false;
                        foreach ($images as $key => $image) {
                            if (is_string($image) && filter_var($image, FILTER_VALIDATE_URL)) {
                                // Check if it's a localhost URL
                                if (
                                    strpos($image, 'localhost') !== false ||
                                    strpos($image, '127.0.0.1') !== false ||
                                    strpos($image, '192.168.') !== false ||
                                    strpos($image, '10.0.') !== false ||
                                    preg_match('/http:\/\/[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+/', $image)
                                ) {
                                    $parsedUrl = parse_url($image);
                                    $path = $parsedUrl['path'] ?? '';

                                    // Extract storage path
                                    if (strpos($path, '/storage/') !== false) {
                                        $storagePath = str_replace('/storage/', '', $path);
                                    } elseif (strpos($path, '/products/') !== false) {
                                        $storagePath = ltrim(str_replace('/products/', 'products/', $path), '/');
                                    } elseif (strpos($path, 'products/') !== false) {
                                        $storagePath = $path;
                                    } else {
                                        // Just filename, add products folder
                                        $filename = basename($path);
                                        $storagePath = 'products/' . $filename;
                                    }

                                    $images[$key] = $storagePath;
                                    $updated = true;
                                }
                            }
                        }

                        if ($updated) {
                            DB::table('products')
                                ->where('id', $product->id)
                                ->update(['images' => json_encode($images)]);
                        }
                    }
                }
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // This migration fixes data, so there's nothing to reverse
    }
};
