<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

// ─────────────────────────────────────────────────────────
// User Model
//
// A Model in Laravel is a PHP class that represents ONE
// table in the database. It lets you read and write data
// using clean PHP code instead of raw SQL.
//
// For example, instead of writing:
//   SELECT * FROM users WHERE id = 1
// You write:
//   User::find(1)
//
// $fillable → Lists the columns that are ALLOWED to be
// filled from a form/API request. This protects your app
// from hackers who might try to inject extra fields.
//
// $hidden → Columns that will NEVER be shown in API
// responses (like passwords!).
//
// Relationships: Laravel can automatically fetch related
// data for you. Instead of writing JOIN queries, you
// define relationships here as simple functions.
// ─────────────────────────────────────────────────────────

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    // ── Columns allowed to be filled ──────────────────────
    protected $fillable = [
        'role_id',
        'name',
        'email',
        'password',
        'phone',
        'address',
        'is_active',
    ];

    // ── Columns to HIDE in API responses ──────────────────
    protected $hidden = [
        'password',
        'remember_token',
    ];

    // ── Data type casting ──────────────────────────────────
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password'          => 'hashed',      // Auto-hash on save
            'is_active'         => 'boolean',
        ];
    }

    // ═══════════════════════════════════════════════════════
    // RELATIONSHIPS
    // These functions let you access related data easily.
    // ═══════════════════════════════════════════════════════

    /**
     * A user BELONGS TO one role.
     * Usage: $user->role->name  → gives you "doctor"
     */
    public function role()
    {
        return $this->belongsTo(Role::class);
    }

    /**
     * A user (doctor) HAS ONE doctor profile.
     * Usage: $user->doctorProfile->specialty
     */
    public function doctorProfile()
    {
        return $this->hasOne(DoctorProfile::class);
    }

    /**
     * A user (homecare) HAS ONE homecare profile.
     * Usage: $user->homecareProfile->service_area
     */
    public function homecareProfile()
    {
        return $this->hasOne(HomecareProfile::class);
    }

    /**
     * A user (lab) HAS ONE laboratory profile.
     * Usage: $user->laboratoryProfile->lab_name
     */
    public function laboratoryProfile()
    {
        return $this->hasOne(LaboratoryProfile::class);
    }

    /**
     * A user (patient) HAS MANY appointments as the patient.
     * Usage: $user->appointments  → list of all their bookings
     */
    public function appointments()
    {
        return $this->hasMany(Appointment::class, 'patient_id');
    }

    /**
     * A user (doctor) HAS MANY appointments assigned to them.
     * Usage: $doctor->doctorAppointments  → their schedule
     */
    public function doctorAppointments()
    {
        return $this->hasMany(Appointment::class, 'doctor_id');
    }

    /**
     * Helper: Check if this user is an Admin
     * Usage: if ($user->isAdmin()) { ... }
     */
    public function isAdmin(): bool
    {
        return $this->role->name === 'admin';
    }

    /**
     * Helper: Check if this user is a Doctor
     */
    public function isDoctor(): bool
    {
        return $this->role->name === 'doctor';
    }

    /**
     * Helper: Check if this user is a Patient
     */
    public function isPatient(): bool
    {
        return $this->role->name === 'patient';
    }
}
