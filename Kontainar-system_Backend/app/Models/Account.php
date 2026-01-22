<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Account extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'parent_id',
        'account_type_id',
        'code',
        'name',
        'description',
        'balance',
        'status',
        'is_system',
        'level'
    ];

    protected $casts = [
        'balance' => 'decimal:2',
        'is_system' => 'boolean',
    ];

    // Relationships
    public function parent()
    {
        return $this->belongsTo(Account::class, 'parent_id');
    }

    public function children()
    {
        return $this->hasMany(Account::class, 'parent_id');
    }

    public function type()
    {
        return $this->belongsTo(AccountType::class, 'account_type_id');
    }

    public function entries()
    {
        return $this->hasMany(JournalEntry::class);
    }

    // Helper to get recursive children
    public function childrenRecursive()
    {
        return $this->children()->with('childrenRecursive');
    }

    // Accessor for full code if needed (e.g. parent code + child code)
    // For now assuming 'code' is the unique identifier like '1101'
}
