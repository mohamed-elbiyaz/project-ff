<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

// ─────────────────────────────────────────────────────────
// LabRequest Model
//
// Represents a patient order for lab tests.
//
// Relationships:
//   - belongsTo User as patient (patient_id)
//   - belongsTo User as lab (lab_id)
//   - hasMany LabRequestTest (the individual tests in this order)
// ─────────────────────────────────────────────────────────

class LabRequest extends Model
{
    protected $fillable = [
        'patient_id',
        'lab_id',
        'requested_date',
        'status', // pending, confirmed, sample_collected, results_ready, cancelled
        'notes',
    ];

    /**
     * Get the patient who ordered the tests.
     */
    public function patient()
    {
        return $this->belongsTo(User::class, 'patient_id');
    }

    /**
     * Get the laboratory handling this order.
     */
    public function lab()
    {
        return $this->belongsTo(User::class, 'lab_id');
    }

    /**
     * Get the tests linked to this request.
     */
    public function tests()
    {
        return $this->hasMany(LabRequestTest::class);
    }
}
