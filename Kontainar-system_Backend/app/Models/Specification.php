<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Specification extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'name',
        'type',
        'values',
        'status',
        'position',
    ];

    protected $casts = [
        'name' => 'array',         // JSON cast for translatable name
        'values' => 'array',       // JSON cast for predefined values
        'status' => 'boolean',
        'position' => 'integer',
    ];
}
