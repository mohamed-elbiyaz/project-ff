<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// ─────────────────────────────────────────────────────────
// MIGRATION 10: lab_request_tests
//
// This is a PIVOT table (also called a junction table).
//
// Why do we need it? Because:
//   A patient can order MULTIPLE tests in ONE lab request.
//   Example: In one request → Blood Test + Urine Analysis + Cholesterol Test
//
// Without this table, we couldn't store multiple tests per request.
//
// It connects:
//   lab_requests ←──→ services
//
// We also store 'price_at_time' — the price of the test
// WHEN the patient booked it. This is important because
// if the lab changes the price later, the patient's old
// order still shows the original price they were charged.
// ─────────────────────────────────────────────────────────

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('lab_request_tests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lab_request_id')           // Which request this belongs to
                  ->constrained('lab_requests')
                  ->onDelete('cascade');                   // If request deleted, remove these too
            $table->foreignId('service_id')               // Which test/service
                  ->constrained('services')
                  ->onDelete('restrict');
            $table->decimal('price_at_time', 8, 2);       // Snapshot of price when booked
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lab_request_tests');
    }
};
