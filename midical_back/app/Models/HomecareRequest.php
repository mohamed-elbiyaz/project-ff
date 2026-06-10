<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

// ─────────────────────────────────────────────────────────
// HomecareRequest Model
//
// Represents a patient booking a home care visit.
//
// Relationships:
//   - belongsTo User as patient (patient_id)
//   - belongsTo User as provider (provider_id)
//   - belongsTo Service as service (service_id)
// ─────────────────────────────────────────────────────────

class HomecareRequest extends Model
{
    protected $fillable = [
        'patient_id',
        'provider_id',
        'service_id',
        'requested_date',
        'requested_time',
        'address',
        'status',
        'notes',
    ];

    /**
     * Get the patient who requested this home care visit.
     */
    public function patient()
    {
        return $this->belongsTo(User::class, 'patient_id');
    }

    /**
     * Get the home care provider who will perform the visit.
     */
    public function provider()
    {
        return $this->belongsTo(User::class, 'provider_id');
    }

    /**
     * Get the specific service requested (e.g. Wound Dressing).
     */
    public function service()
    {
        return $this->belongsTo(Service::class);
    }
}
