<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AccountType extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'slug', // asset, liability, equity, revenue, expense
        'code',
        'color',
    ];

    public function accounts()
    {
        return $this->hasMany(Account::class);
    }
}
