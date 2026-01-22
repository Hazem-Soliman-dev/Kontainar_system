<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class SubStore extends Model
{
    use SoftDeletes;

    /**
     * Assignment status constants
     */
    public const ASSIGNMENT_UNASSIGNED = 'unassigned';
    public const ASSIGNMENT_PENDING = 'pending';
    public const ASSIGNMENT_ASSIGNED = 'assigned';
    public const ASSIGNMENT_REVOKED = 'revoked';

    protected $fillable = [
        'name', 'name_en', 'code', 'description', 'description_en',
        'status', 'settings', 'hub_trader_id',
        'assignment_status', 'assigned_at', 'assigned_by', 'assignment_notes',
        'domain', 'db_name', 'db_host', 'db_username', 'db_password',
        'api_token', 'webhook_secret', 'webhook_url',
    ];

    protected $casts = [
        'settings' => 'array',
        'assigned_at' => 'datetime',
        'db_password' => 'encrypted',
    ];

    // =====================
    // Relationships
    // =====================

    /**
     * Orders placed on this sub-store
     */
    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }

    /**
     * Products published to this sub-store
     */
    public function publishedProducts(): HasMany
    {
        return $this->hasMany(PublishedProduct::class);
    }

    /**
     * The trader user associated with this sub-store via hub_user_id
     */
    public function trader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'hub_trader_id', 'hub_user_id');
    }

    /**
     * The admin who assigned this store
     */
    public function assignedByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_by');
    }

    // Legacy alias for backwards compatibility
    public function user()
    {
        return $this->trader();
    }

    // =====================
    // Assignment Methods
    // =====================

    /**
     * Check if store is assigned to a trader
     */
    public function isAssigned(): bool
    {
        return $this->assignment_status === self::ASSIGNMENT_ASSIGNED
            && !empty($this->hub_trader_id);
    }

    /**
     * Check if store is available for assignment
     */
    public function isAvailable(): bool
    {
        return in_array($this->assignment_status, [
            self::ASSIGNMENT_UNASSIGNED,
            self::ASSIGNMENT_REVOKED,
        ]);
    }

    /**
     * Check if store has pending assignment request
     */
    public function isPending(): bool
    {
        return $this->assignment_status === self::ASSIGNMENT_PENDING;
    }

    /**
     * Assign store to a trader
     */
    public function assignTo(string $hubTraderId, int $assignedBy, ?string $notes = null): bool
    {
        $this->hub_trader_id = $hubTraderId;
        $this->assignment_status = self::ASSIGNMENT_ASSIGNED;
        $this->assigned_at = now();
        $this->assigned_by = $assignedBy;
        $this->assignment_notes = $notes;
        $this->status = 'active';

        return $this->save();
    }

    /**
     * Revoke store assignment
     */
    public function revokeAssignment(?string $notes = null): bool
    {
        $this->hub_trader_id = null;
        $this->assignment_status = self::ASSIGNMENT_REVOKED;
        $this->assignment_notes = $notes;
        // Keep assigned_at and assigned_by for audit trail

        return $this->save();
    }

    /**
     * Mark store as pending assignment (trader requested)
     */
    public function markPending(string $hubTraderId): bool
    {
        $this->hub_trader_id = $hubTraderId;
        $this->assignment_status = self::ASSIGNMENT_PENDING;

        return $this->save();
    }

    // =====================
    // Scopes
    // =====================

    /**
     * Scope to filter by assignment status
     */
    public function scopeByAssignmentStatus($query, string $status)
    {
        return $query->where('assignment_status', $status);
    }

    /**
     * Scope to get unassigned stores
     */
    public function scopeUnassigned($query)
    {
        return $query->whereIn('assignment_status', [
            self::ASSIGNMENT_UNASSIGNED,
            self::ASSIGNMENT_REVOKED,
        ]);
    }

    /**
     * Scope to get stores assigned to a specific trader
     */
    public function scopeAssignedTo($query, string $hubTraderId)
    {
        return $query->where('hub_trader_id', $hubTraderId)
            ->where('assignment_status', self::ASSIGNMENT_ASSIGNED);
    }

    /**
     * Scope to get pending assignment requests
     */
    public function scopePending($query)
    {
        return $query->where('assignment_status', self::ASSIGNMENT_PENDING);
    }
}
