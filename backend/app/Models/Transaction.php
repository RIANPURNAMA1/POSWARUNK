<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Transaction extends Model
{
    protected $fillable = ['total', 'metode', 'bayar', 'kembalian'];

    public function items()
    {
        return $this->hasMany(TransactionItem::class);
    }
}

