<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// ─────────────────────────────────────────────────────────
// MIGRATION 6: services
//
// This table stores the list of services that labs and
// home care providers offer.
//
// Examples:
//   - Lab offers: "Blood Test" at 800 DZD
//   - Lab offers: "Urine Analysis" at 500 DZD
//   - HomeCare offers: "Wound Dressing" at 1200 DZD
//
// The 'type' column tells us if it's a lab or homecare service.
// The 'provider_id' tells us WHICH lab or homecare it belongs to.
// ─────────────────────────────────────────────────────────

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('services', function (Blueprint $table) {
            $table->id();
            $table->foreignId('provider_id')              // Which user (lab/homecare) offers this
                  ->constrained('users')                  // References the users table
                  ->onDelete('cascade');
            $table->string('name', 150);                  // e.g. "Blood Test"
            $table->text('description')->nullable();       // What's included
            $table->decimal('price', 8, 2)->default(0);  // Cost in local currency
            $table->enum('type', ['lab', 'homecare']);    // Which kind of service
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('services');
    }
};
