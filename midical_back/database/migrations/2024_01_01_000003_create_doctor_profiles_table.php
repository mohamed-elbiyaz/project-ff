<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// ─────────────────────────────────────────────────────────
// MIGRATION 3: doctor_profiles
//
// Doctors have extra info that normal users don't have:
//   - What is their specialty? (Cardiology, Dentistry...)
//   - What is their fee per consultation?
//   - What are their working hours?
//
// This table has a ONE-TO-ONE relationship with users:
//   One user (doctor) → has exactly one doctor_profile
//
// The 'user_id' column is both a foreign key AND unique,
// which enforces the one-to-one rule.
// ─────────────────────────────────────────────────────────

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('doctor_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')
                  ->unique()                    // One doctor = one profile only
                  ->constrained()
                  ->onDelete('cascade');         // If user deleted, delete profile too
            $table->string('specialty', 100);              // e.g. "Cardiology"
            $table->text('bio')->nullable();                // About the doctor
            $table->decimal('consultation_fee', 8, 2)      // e.g. 500.00 DZD
                  ->default(0.00);
            $table->time('available_from')->nullable();    // e.g. 08:00
            $table->time('available_to')->nullable();      // e.g. 17:00
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('doctor_profiles');
    }
};
