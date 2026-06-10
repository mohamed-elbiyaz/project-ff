<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// ─────────────────────────────────────────────────────────
// MIGRATION 2: users
//
// This is the MAIN table. EVERY person who uses RendezMed
// (admin, doctor, patient, lab...) has ONE row here.
//
// The 'role_id' column links each user to their role.
// For example:
//   role_id = 1 → this user is an Admin
//   role_id = 3 → this user is a Patient
//
// We use foreignId('role_id') which means:
//   "This number must exist in the roles table"
// Laravel will prevent saving a role_id that doesn't exist!
// ─────────────────────────────────────────────────────────

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();                                  // Auto ID: 1, 2, 3...
            $table->foreignId('role_id')                  // Links to roles table
                  ->constrained()                          // Enforces the link
                  ->onDelete('restrict');                  // Can't delete a role if users use it
            $table->string('name', 100);                  // Full name
            $table->string('email', 150)->unique();       // Login email (must be unique)
            $table->string('password');                    // Hashed password (never plain text!)
            $table->string('phone', 20)->nullable();      // Phone number (optional)
            $table->text('address')->nullable();           // Address (optional)
            $table->boolean('is_active')->default(true);  // Admin can disable a user
            $table->timestamp('email_verified_at')->nullable(); // For email verification
            $table->rememberToken();                       // For "Remember Me" login
            $table->timestamps();                          // created_at & updated_at
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('users');
    }
};
