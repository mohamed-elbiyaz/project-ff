<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

// ─────────────────────────────────────────────────────────
// HomecareProfile Model
//
// Represents professional details for a Home Care provider.
//
// Relationship:
//   HomecareProfile belongs to one User.
// ─────────────────────────────────────────────────────────

class HomecareProfile extends Model
{
    protected $fillable = [
        'user_id',
        'service_area',
        'description',
    ];

    /**
     * Get the user who owns this profile.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
