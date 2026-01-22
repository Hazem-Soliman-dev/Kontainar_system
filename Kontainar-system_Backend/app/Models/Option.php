<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Option extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'name',
        'code',
        'type',
        'required',
        'multi_select',
        'status',
        'position',
        'values',
    ];

    protected $casts = [
        'name' => 'array',         // JSON cast for translatable name
        'values' => 'array',       // JSON cast for option values
        'required' => 'boolean',
        'multi_select' => 'boolean',
        'position' => 'integer',
    ];
}
