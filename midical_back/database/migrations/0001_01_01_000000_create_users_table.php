<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// This migration creates 3 tables needed by Laravel's session system:
// - password_reset_tokens : stores temporary tokens when user forgets password
// - sessions              : tracks active login sessions
// Plus the core: users table

return new class extends Migration
{
    /**
     * Run the migrations.
     * This function runs when you do: php artisan migrate
     */
    public function up(): void
    {
        // ─────────────────────────────────────────────
        // TABLE: password_reset_tokens
        // Purpose: When a user clicks "Forgot Password",
        //          we store a temporary code here
        // ─────────────────────────────────────────────
        Schema::create('password_reset_tokens', function (Blueprint $table) {
            $table->string('email')->primary();  // The user's email (unique key)
            $table->string('token');             // The secret reset code
            $table->timestamp('created_at')->nullable();
        });

        // ─────────────────────────────────────────────
        // TABLE: sessions
        // Purpose: Tracks who is currently logged in
        //          Laravel manages this automatically
        // ─────────────────────────────────────────────
        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->foreignId('user_id')->nullable()->index();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->longText('payload');
            $table->integer('last_activity')->index();
        });
    }

    /**
     * Reverse the migrations.
     * This function runs when you do: php artisan migrate:rollback
     * It DELETES the tables (undo everything above)
     */
    public function down(): void
    {
        Schema::dropIfExists('sessions');
        Schema::dropIfExists('password_reset_tokens');
    }
};
