<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Cart extends Model
{
    protected $fillable = [
        'user_id',
        'session_id',
        'items',
        'subtotal',
    ];

    protected $casts = [
        'items' => 'array',
        'subtotal' => 'decimal:2',
    ];

    protected $attributes = [
        'items' => '[]',
        'subtotal' => 0,
    ];

    /**
     * Get the user that owns the cart.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get cart by user or session.
     */
    public static function getCart($userId = null, $sessionId = null): ?self
    {
        if ($userId) {
            return static::where('user_id', $userId)->first();
        }

        if ($sessionId) {
            return static::where('session_id', $sessionId)->first();
        }

        return null;
    }

    /**
     * Get or create cart for user or session.
     */
    public static function getOrCreateCart($userId = null, $sessionId = null): self
    {
        $cart = static::getCart($userId, $sessionId);

        if (!$cart) {
            $cart = static::create([
                'user_id' => $userId,
                'session_id' => $sessionId,
                'items' => [],
                'subtotal' => 0,
            ]);
        }

        return $cart;
    }

    /**
     * Add item to cart.
     */
    public function addItem(array $item): self
    {
        $items = $this->items ?? [];
        $productId = $item['product_id'];
        $quantity = $item['quantity'] ?? 1;

        // Check if item already exists
        $existingIndex = null;
        foreach ($items as $index => $existingItem) {
            if ($existingItem['product_id'] == $productId) {
                $existingIndex = $index;
                break;
            }
        }

        if ($existingIndex !== null) {
            // Update quantity
            $items[$existingIndex]['quantity'] += $quantity;
        } else {
            // Add new item
            $items[] = $item;
        }

        $this->items = $items;
        $this->recalculateSubtotal();
        $this->save();

        return $this;
    }

    /**
     * Update item quantity.
     */
    public function updateItemQuantity($productId, int $quantity): self
    {
        $items = $this->items ?? [];

        foreach ($items as $index => $item) {
            if ($item['product_id'] == $productId) {
                if ($quantity <= 0) {
                    unset($items[$index]);
                } else {
                    $items[$index]['quantity'] = $quantity;
                }
                break;
            }
        }

        $this->items = array_values($items);
        $this->recalculateSubtotal();
        $this->save();

        return $this;
    }

    /**
     * Remove item from cart.
     */
    public function removeItem($productId): self
    {
        $items = $this->items ?? [];

        $this->items = array_values(array_filter($items, function ($item) use ($productId) {
            return $item['product_id'] != $productId;
        }));

        $this->recalculateSubtotal();
        $this->save();

        return $this;
    }

    /**
     * Clear all items from cart.
     */
    public function clearItems(): self
    {
        $this->items = [];
        $this->subtotal = 0;
        $this->save();

        return $this;
    }

    /**
     * Recalculate subtotal.
     */
    public function recalculateSubtotal(): void
    {
        $subtotal = 0;

        foreach ($this->items ?? [] as $item) {
            $price = floatval($item['price'] ?? 0);
            $quantity = intval($item['quantity'] ?? 1);
            $subtotal += $price * $quantity;
        }

        $this->subtotal = $subtotal;
    }

    /**
     * Get item count.
     */
    public function getItemCountAttribute(): int
    {
        return array_sum(array_column($this->items ?? [], 'quantity'));
    }

    /**
     * Merge guest cart into user cart.
     */
    public static function mergeGuestCart($userId, $sessionId): ?self
    {
        $guestCart = static::where('session_id', $sessionId)->first();

        if (!$guestCart || empty($guestCart->items)) {
            return static::getOrCreateCart($userId);
        }

        $userCart = static::getOrCreateCart($userId);

        foreach ($guestCart->items as $item) {
            $userCart->addItem($item);
        }

        // Delete guest cart
        $guestCart->delete();

        return $userCart;
    }
}
