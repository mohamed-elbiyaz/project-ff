<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

// ─────────────────────────────────────────────────────────
// LaboratoryProfile Model
//
// Represents the professional details for a Laboratory provider.
//
// Relationship:
//   LaboratoryProfile belongs to one User.
// ─────────────────────────────────────────────────────────

class LaboratoryProfile extends Model
{
    protected $fillable = [
        'user_id',
        'lab_name',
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
