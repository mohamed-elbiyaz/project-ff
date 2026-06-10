<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

// ─────────────────────────────────────────────────────────
// Service Model
//
// Represents a service or test offered by a Lab or Home Care provider.
//
// Relationship:
//   - belongsTo User as provider (provider_id)
// ─────────────────────────────────────────────────────────

class Service extends Model
{
    protected $fillable = [
        'provider_id',
        'name',
        'description',
        'price',
        'type', // 'lab' or 'homecare'
    ];

    /**
     * Get the provider user who offers this service.
     */
    public function provider()
    {
        return $this->belongsTo(User::class, 'provider_id');
    }
}
