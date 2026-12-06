<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\AdminController;
use Illuminate\Support\Facades\Route;

// ─────────────────────────────────────────────────────────
// API Routes
//
// These routes are prefixed with "/api" automatically.
// Example: Route::post('/login') is accessed via POST /api/login
// ─────────────────────────────────────────────────────────

// ── Public Routes (No authentication required) ───────────
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Public search endpoints (no auth needed)
Route::get('/public/doctors', [\App\Http\Controllers\Api\PublicController::class, 'searchDoctors']);
Route::get('/public/doctors/{id}', [\App\Http\Controllers\Api\PublicController::class, 'getDoctorProfile']);
Route::get('/public/homecares', [\App\Http\Controllers\Api\PublicController::class, 'searchHomecares']);
Route::get('/public/laboratories', [\App\Http\Controllers\Api\PublicController::class, 'searchLaboratories']);

// ── Protected Routes (Requires a valid Sanctum token) ────
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    // ── Doctor Routes (Only accessible by Doctors) ────────
    Route::middleware('role:doctor')->prefix('doctor')->group(function () {
        Route::get('/profile', [\App\Http\Controllers\Api\DoctorController::class, 'getProfile']);
        Route::post('/profile', [\App\Http\Controllers\Api\DoctorController::class, 'updateProfile']);
        Route::get('/appointments', [\App\Http\Controllers\Api\DoctorController::class, 'getAppointments']);
        Route::put('/appointments/{id}/status', [\App\Http\Controllers\Api\DoctorController::class, 'updateAppointmentStatus']);
    });

    // ── Home Care Routes (Only accessible by Homecare Providers) ──
    Route::middleware('role:homecare')->prefix('homecare')->group(function () {
        Route::get('/profile', [\App\Http\Controllers\Api\HomecareController::class, 'getProfile']);
        Route::post('/profile', [\App\Http\Controllers\Api\HomecareController::class, 'updateProfile']);
        Route::get('/services', [\App\Http\Controllers\Api\HomecareController::class, 'getServices']);
        Route::post('/services', [\App\Http\Controllers\Api\HomecareController::class, 'addService']);
        Route::put('/services/{id}', [\App\Http\Controllers\Api\HomecareController::class, 'updateService']);
        Route::delete('/services/{id}', [\App\Http\Controllers\Api\HomecareController::class, 'deleteService']);
        Route::get('/requests', [\App\Http\Controllers\Api\HomecareController::class, 'getRequests']);
        Route::put('/requests/{id}/status', [\App\Http\Controllers\Api\HomecareController::class, 'updateRequestStatus']);
    });

    // ── Patient Dashboard Routes (Only accessible by Patients) ──
    Route::middleware('role:patient')->prefix('patient')->group(function () {
        Route::get('/services', [\App\Http\Controllers\Api\PatientDashboardController::class, 'listServices']);
        Route::post('/appointments', [\App\Http\Controllers\Api\PatientDashboardController::class, 'bookAppointment']);
        Route::post('/homecare', [\App\Http\Controllers\Api\PatientDashboardController::class, 'requestHomecare']);
        Route::post('/lab', [\App\Http\Controllers\Api\PatientDashboardController::class, 'orderLabTest']);
        Route::get('/requests', [\App\Http\Controllers\Api\PatientDashboardController::class, 'myRequests']);
    });

    // ── Admin Routes (Only accessible by Admin) ──────────
    Route::middleware('role:admin')->prefix('admin')->group(function () {
        // Users
        Route::get('/users', [AdminController::class, 'listUsers']);
        Route::post('/users', [AdminController::class, 'createUser']);
        Route::put('/users/{id}', [AdminController::class, 'updateUser']);
        Route::delete('/users/{id}', [AdminController::class, 'deleteUser']);

        // Services
        Route::get('/services', [AdminController::class, 'listServices']);
        Route::post('/services', [AdminController::class, 'createService']);
        Route::put('/services/{id}', [AdminController::class, 'updateService']);
        Route::delete('/services/{id}', [AdminController::class, 'deleteService']);
    });
});
