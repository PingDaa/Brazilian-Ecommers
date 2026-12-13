<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrderItem extends Model
{
    protected $table = 'order_items';
    protected $primaryKey = ['order_id', 'order_item_id'];
    public $incrementing = false;
    public $timestamps = false;

    protected $fillable = [
        'order_id',
        'order_item_id',
        'product_id',
        'quantity',
        'shipping_limit_date',
        'price',
        'freight_value',
    ];

    protected $casts = [
        'quantity' => 'integer',
        'price' => 'decimal:2',
        'freight_value' => 'decimal:2',
        'shipping_limit_date' => 'datetime',
    ];

    // Menangani Composite Primary Key (order_id, order_item_id)
    protected function setKeysForSaveQuery($query): Builder
    {
        foreach ((array) $this->getKeyName() as $keyField) {
            $query->where($keyField, '=', $this->getOriginal($keyField) ?? $this->getAttribute($keyField));
        }

        return $query;
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class, 'order_id', 'order_id');
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class, 'product_id', 'product_id');
    }
}