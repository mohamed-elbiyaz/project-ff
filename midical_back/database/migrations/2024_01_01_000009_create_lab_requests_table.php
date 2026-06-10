<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// ─────────────────────────────────────────────────────────
// MIGRATION 9: lab_requests
//
// This table records when a PATIENT orders a lab test.
//
// Notice: we don't store the specific tests here!
// A patient might order 3 different tests in one request.
// We store those in the next table: lab_request_tests
//
// Status flow for lab:
//   pending → confirmed → sample_collected → results_ready
//       └──→ cancelled
// ─────────────────────────────────────────────────────────

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('lab_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('patient_id')
                  ->constrained('users')
                  ->onDelete('cascade');
            $table->foreignId('lab_id')                   // Which laboratory
                  ->constrained('users')
                  ->onDelete('cascade');
            $table->date('requested_date');               // When patient wants results
            $table->enum('status', [
                'pending',           // Patient ordered, waiting for lab
                'confirmed',         // Lab accepted the order
                'sample_collected',  // Lab has taken the blood/urine sample
                'results_ready',     // Results are available for patient
                'cancelled',
            ])->default('pending');
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lab_requests');
    }
};
