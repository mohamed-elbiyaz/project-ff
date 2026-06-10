<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

// ─────────────────────────────────────────────────────────
// DoctorProfile Model
//
// Represents one row in the 'doctor_profiles' table.
//
// Relationship:
//   DoctorProfile belongs to one User (doctor).
// ─────────────────────────────────────────────────────────

class DoctorProfile extends Model
{
    protected $fillable = [
        'user_id',
        'specialty',
        'bio',
        'consultation_fee',
        'available_from',
        'available_to',
    ];

    /**
     * Get the user that owns the profile.
     * Usage: $profile->user->name
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
