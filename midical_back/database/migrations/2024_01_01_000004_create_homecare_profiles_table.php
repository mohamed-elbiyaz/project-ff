<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// ─────────────────────────────────────────────────────────
// MIGRATION 4: homecare_profiles
//
// Home care providers have extra info:
//   - Which areas/zones do they cover?
//   - What services do they describe?
//
// Same pattern as doctor_profiles:
//   One user (homecare) → one homecare_profile
// ─────────────────────────────────────────────────────────

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('homecare_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')
                  ->unique()
                  ->constrained()
                  ->onDelete('cascade');
            $table->string('service_area', 200)->nullable(); // e.g. "Algiers, Blida"
            $table->text('description')->nullable();          // About their services
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('homecare_profiles');
    }
};
