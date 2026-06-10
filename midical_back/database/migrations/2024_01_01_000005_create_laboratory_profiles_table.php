<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// ─────────────────────────────────────────────────────────
// MIGRATION 5: laboratory_profiles
//
// Laboratories have extra info:
//   - What is the official name of the lab?
//   - A description about what they offer
//
// Same one-to-one pattern as other profiles.
// ─────────────────────────────────────────────────────────

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('laboratory_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')
                  ->unique()
                  ->constrained()
                  ->onDelete('cascade');
            $table->string('lab_name', 150);       // Official laboratory name
            $table->text('description')->nullable(); // About the lab
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('laboratory_profiles');
    }
};
