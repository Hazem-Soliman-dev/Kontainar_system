<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ShippingCompany extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'price',
        'delivery_time',
        'logo',
        'status', // boolean
        'is_default', // boolean
    ];

    protected $casts = [
        'price' => 'decimal:2',
        'status' => 'boolean',
        'is_default' => 'boolean',
    ];
}
