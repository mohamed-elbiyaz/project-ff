<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// ─────────────────────────────────────────────────────────
// MIGRATION 7: appointments
//
// This table records when a PATIENT books a DOCTOR.
//
// It has TWO foreign keys pointing to the users table:
//   1. patient_id → the person booking (role: patient)
//   2. doctor_id  → the person being booked (role: doctor)
//
// Status flow:
//   pending → confirmed → completed
//       └──→ cancelled
//
// The 'status' uses ENUM which means only these exact
// values are allowed. Nothing else can be saved.
// ─────────────────────────────────────────────────────────

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('appointments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('patient_id')               // The patient
                  ->constrained('users')
                  ->onDelete('cascade');
            $table->foreignId('doctor_id')                // The doctor
                  ->constrained('users')
                  ->onDelete('cascade');
            $table->date('appointment_date');              // e.g. 2024-06-15
            $table->time('appointment_time');              // e.g. 10:30
            $table->enum('status', [
                'pending',      // Patient just booked, waiting for doctor
                'confirmed',    // Doctor accepted the appointment
                'completed',    // Visit is done
                'cancelled',    // Either side cancelled
            ])->default('pending');
            $table->text('notes')->nullable();             // Patient's symptoms or notes
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('appointments');
    }
};
