<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

// ─────────────────────────────────────────────────────────
// Appointment Model
//
// Represents a booked consultation between a patient and doctor.
//
// Relationships:
//   - belongsTo User as patient (patient_id)
//   - belongsTo User as doctor (doctor_id)
// ─────────────────────────────────────────────────────────

class Appointment extends Model
{
    protected $fillable = [
        'patient_id',
        'doctor_id',
        'appointment_date',
        'appointment_time',
        'status',
        'notes',
    ];

    /**
     * Get the patient user who booked the appointment.
     * Usage: $appointment->patient->name
     */
    public function patient()
    {
        return $this->belongsTo(User::class, 'patient_id');
    }

    /**
     * Get the doctor user being booked.
     * Usage: $appointment->doctor->name
     */
    public function doctor()
    {
        return $this->belongsTo(User::class, 'doctor_id');
    }
}
