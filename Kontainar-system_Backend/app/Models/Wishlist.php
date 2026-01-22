<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Wishlist extends Model
{
    protected $fillable = [
        'user_id',
        'product_id',
    ];

    /**
     * Get the user that owns the wishlist item.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the product.
     */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    /**
     * Check if product is in user's wishlist.
     */
    public static function isInWishlist($userId, $productId): bool
    {
        return static::where('user_id', $userId)
            ->where('product_id', $productId)
            ->exists();
    }

    /**
     * Toggle wishlist item.
     */
    public static function toggle($userId, $productId): array
    {
        $existing = static::where('user_id', $userId)
            ->where('product_id', $productId)
            ->first();

        if ($existing) {
            $existing->delete();
            return ['added' => false, 'message' => 'تمت الإزالة من المفضلة'];
        }

        static::create([
            'user_id' => $userId,
            'product_id' => $productId,
        ]);

        return ['added' => true, 'message' => 'تمت الإضافة للمفضلة'];
    }

    /**
     * Get user's wishlist with products.
     */
    public static function getUserWishlist($userId)
    {
        return static::with('product')
            ->where('user_id', $userId)
            ->orderBy('created_at', 'desc')
            ->get();
    }
}
