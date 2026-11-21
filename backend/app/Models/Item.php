<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Item extends Model
{
    protected $fillable = [
        'category_id', 'supplier_id', 'name', 'sku', 'unit', 'stock_current', 'stock_min',
    ];

    protected $casts = [
        'stock_current' => 'integer',
        'stock_min' => 'integer',
    ];

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function supplier()
    {
        return $this->belongsTo(Supplier::class);
    }

    public function transactions()
    {
        return $this->hasMany(Transaction::class);
    }

    public function isLowStock(): bool
    {
        return $this->stock_current <= $this->stock_min;
    }
}
