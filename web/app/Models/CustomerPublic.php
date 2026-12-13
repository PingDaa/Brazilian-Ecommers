<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CustomerPublic extends Model
{
    // Membaca dari VIEW database yang menyembunyikan kolom phone_encrypted
    protected $table = 'v_customers_public';
    protected $primaryKey = 'customer_id';
    public $incrementing = false;
    protected $keyType = 'string';
    public $timestamps = false;

    protected $casts = [
        'created_at' => 'datetime',
    ];
}