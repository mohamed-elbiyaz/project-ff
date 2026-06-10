<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// ─────────────────────────────────────────────────────────
// MIGRATION 8: homecare_requests
//
// This table records when a PATIENT requests a HOME CARE visit.
//
// Like appointments, it has two user links:
//   1. patient_id  → who is requesting
//   2. provider_id → which home care provider will handle it
//
// It also links to 'services' so we know WHICH service
// the patient is requesting (e.g. "Wound Dressing").
//
// 'address' here is important — the provider needs to know
// WHERE to go for the home visit!
// ─────────────────────────────────────────────────────────

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('homecare_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('patient_id')
                  ->constrained('users')
                  ->onDelete('cascade');
            $table->foreignId('provider_id')              // The home care provider
                  ->constrained('users')
                  ->onDelete('cascade');
            $table->foreignId('service_id')               // Which service was requested
                  ->constrained('services')
                  ->onDelete('restrict');                  // Don't delete service if requests exist
            $table->date('requested_date');               // When the patient wants the visit
            $table->time('requested_time')->nullable();   // Preferred time
            $table->text('address');                       // The home address for the visit
            $table->enum('status', [
                'pending',
                'confirmed',
                'completed',
                'cancelled',
            ])->default('pending');
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('homecare_requests');
    }
};
