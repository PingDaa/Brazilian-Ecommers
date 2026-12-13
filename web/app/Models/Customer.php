<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Customer extends Model
{
    protected $table = 'customers';
    protected $primaryKey = 'customer_id';
    public $incrementing = false;
    protected $keyType = 'string';
    public $timestamps = false;

    protected $fillable = [
        'customer_id',
        'customer_name',
        'customer_email',
        'phone_encrypted',
        'customer_zip_code_prefix',
        'customer_city',
        'customer_state',
        'created_at',
    ];

    protected $hidden = [
        'phone_encrypted',
    ];

    protected $casts = [
        'created_at' => 'datetime',
    ];

    public function appUser(): HasOne
    {
        return $this->hasOne(AppUser::class, 'customer_id', 'customer_id');
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class, 'customer_id', 'customer_id');
    }

    // Mengenkripsi nomor telepon menjadi data biner VARBINARY memakai kunci dari .env
    public static function encryptPhone(string $plainPhone): string
    {
        $key = hash('sha256', env('PHONE_ENCRYPTION_KEY', 'BrazilianMartSecretKey2026!'), true);
        $iv = substr($key, 0, 16);
        return openssl_encrypt($plainPhone, 'AES-256-CBC', $key, OPENSSL_RAW_DATA, $iv);
    }

    // Mendekripsi nomor telepon (khusus Admin atau pemilik akun)
    public function getDecryptedPhoneAttribute(): string
    {
        if (empty($this->phone_encrypted)) {
            return '-';
        }
        $key = hash('sha256', env('PHONE_ENCRYPTION_KEY', 'BrazilianMartSecretKey2026!'), true);
        $iv = substr($key, 0, 16);
        $decrypted = openssl_decrypt($this->phone_encrypted, 'AES-256-CBC', $key, OPENSSL_RAW_DATA, $iv);

        return $decrypted !== false
            ? $decrypted
            : '[Terenskripsi: ' . strtoupper(substr(bin2hex($this->phone_encrypted), 0, 8)) . '***]';
    }
}