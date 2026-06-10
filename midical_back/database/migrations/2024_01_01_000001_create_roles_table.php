<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// ─────────────────────────────────────────────────────────
// MIGRATION 1: roles
//
// This is the FIRST table we create because every other
// table (especially 'users') depends on it.
//
// Think of it like an Excel sheet with 2 rows:
//   id | name
//   1  | admin
//   2  | doctor
//   3  | patient
//   4  | homecare
//   5  | laboratory
// ─────────────────────────────────────────────────────────

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('roles', function (Blueprint $table) {
            $table->id();                          // Auto-number: 1, 2, 3...
            $table->string('name', 50)->unique();  // Role name, must be unique
            $table->timestamps();                  // Adds created_at and updated_at
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('roles');
    }
};
