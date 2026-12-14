<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;

class AppUser extends Authenticatable
{
    protected $table = 'app_users';
    protected $primaryKey = 'user_id';
    public $timestamps = false;

    protected $fillable = [
        'customer_id',
        'username',
        'password_hash',
        'role',
        'is_active',
        'created_at',
    ];

    protected $hidden = [
        'password_hash',
    ];

    public function getAuthPasswordName(): string
    {
        return 'password_hash';
    }

    public function getAuthPassword(): string
    {
        return $this->password_hash;
    }

    public function customer()
    {
        return $this->belongsTo(Customer::class, 'customer_id', 'customer_id');
    }

    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    public function isOperator(): bool
    {
        return $this->role === 'operator';
    }

    public function isPelanggan(): bool
    {
        return $this->role === 'pelanggan';
    }
}