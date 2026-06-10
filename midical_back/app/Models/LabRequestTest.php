<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

// ─────────────────────────────────────────────────────────
// LabRequestTest Model
//
// Represents one individual test inside a patient's lab order.
// Acts as the pivot connecting lab_requests and services.
// ─────────────────────────────────────────────────────────

class LabRequestTest extends Model
{
    // Explicitly specify the table name since Laravel looks for plural
    protected $table = 'lab_request_tests';

    protected $fillable = [
        'lab_request_id',
        'service_id',
        'price_at_time',
    ];

    /**
     * Get the lab request/order this test belongs to.
     */
    public function labRequest()
    {
        return $this->belongsTo(LabRequest::class);
    }

    /**
     * Get the service definition (test details).
     */
    public function service()
    {
        return $this->belongsTo(Service::class);
    }
}
