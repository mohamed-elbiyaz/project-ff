<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Role;
use Illuminate\Http\Request;

// ─────────────────────────────────────────────────────────
// PublicController
//
// Public endpoints accessible without authentication.
// Used by patients to search for doctors, labs, etc.
// ─────────────────────────────────────────────────────────

class PublicController extends Controller
{
    /**
     * SEARCH DOCTORS
     * Returns a list of active doctors with their profiles.
     * Supports filtering by name, specialty, and city.
     *
     * GET /api/public/doctors?q=cardio&city=Rabat&specialty=Cardiologue
     */
    public function searchDoctors(Request $request)
    {
        $doctorRole = Role::where('name', 'doctor')->first();

        if (!$doctorRole) {
            return response()->json(['doctors' => []], 200);
        }

        $query = User::where('role_id', $doctorRole->id)
            ->where('is_active', true)
            ->with('doctorProfile');

        // Filter by name or specialty (full-text search)
        if ($search = $request->query('q')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhereHas('doctorProfile', function ($q2) use ($search) {
                      $q2->where('specialty', 'like', "%{$search}%");
                  });
            });
        }

        // Filter by city
        if ($city = $request->query('city')) {
            $query->where('address', 'like', "%{$city}%");
        }

        // Filter by specialty
        if ($specialty = $request->query('specialty')) {
            $query->whereHas('doctorProfile', function ($q) use ($specialty) {
                $q->where('specialty', 'like', "%{$specialty}%");
            });
        }

        $doctors = $query->get()->map(function ($user) {
            return [
                'id'               => $user->id,
                'name'             => $user->name,
                'phone'            => $user->phone,
                'address'          => $user->address,
                'specialty'        => $user->doctorProfile?->specialty ?? '—',
                'bio'              => $user->doctorProfile?->bio ?? '',
                'consultation_fee' => $user->doctorProfile?->consultation_fee ?? null,
                'available_from'   => $user->doctorProfile?->available_from ?? null,
                'available_to'     => $user->doctorProfile?->available_to ?? null,
                'has_profile'      => !is_null($user->doctorProfile),
            ];
        });

        return response()->json(['doctors' => $doctors], 200);
    }

    /**
     * GET SINGLE DOCTOR PROFILE
     * Returns profile data for a specific doctor by user ID.
     *
     * GET /api/public/doctors/{id}
     */
    public function getDoctorProfile($id)
    {
        $doctorRole = Role::where('name', 'doctor')->first();

        if (!$doctorRole) {
            return response()->json(['message' => 'Doctor role not found.'], 404);
        }

        $user = User::where('id', $id)
            ->where('role_id', $doctorRole->id)
            ->where('is_active', true)
            ->with('doctorProfile')
            ->first();

        if (!$user) {
            return response()->json(['message' => 'Doctor not found.'], 404);
        }

        return response()->json([
            'doctor' => [
                'id'               => $user->id,
                'name'             => $user->name,
                'phone'            => $user->phone,
                'address'          => $user->address,
                'specialty'        => $user->doctorProfile?->specialty ?? '—',
                'bio'              => $user->doctorProfile?->bio ?? '',
                'consultation_fee' => $user->doctorProfile?->consultation_fee ?? null,
                'available_from'   => $user->doctorProfile?->available_from ?? null,
                'available_to'     => $user->doctorProfile?->available_to ?? null,
                'has_profile'      => !is_null($user->doctorProfile),
            ]
        ], 200);
    }

    /**
     * SEARCH HOME CARE PROVIDERS
     * Returns a list of active home care providers with their profiles.
     */
    public function searchHomecares(Request $request)
    {
        $role = Role::where('name', 'homecare')->first();

        if (!$role) {
            return response()->json(['providers' => []], 200);
        }

        $query = User::where('role_id', $role->id)
            ->where('is_active', true)
            ->with('homecareProfile');

        if ($search = $request->query('q')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('address', 'like', "%{$search}%");
            });
        }

        $providers = $query->get()->map(function ($user) {
            return [
                'id'           => $user->id,
                'name'         => $user->name,
                'phone'        => $user->phone,
                'address'      => $user->address,
                'service_area' => $user->homecareProfile?->service_area ?? '—',
                'description'  => $user->homecareProfile?->description ?? '',
            ];
        });

        return response()->json(['providers' => $providers], 200);
    }

    /**
     * SEARCH LABORATORIES
     * Returns a list of active laboratories with their profiles.
     */
    public function searchLaboratories(Request $request)
    {
        $role = Role::where('name', 'laboratory')->first();

        if (!$role) {
            return response()->json(['laboratories' => []], 200);
        }

        $query = User::where('role_id', $role->id)
            ->where('is_active', true)
            ->with('laboratoryProfile');

        if ($search = $request->query('q')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('address', 'like', "%{$search}%");
            });
        }

        $laboratories = $query->get()->map(function ($user) {
            return [
                'id'          => $user->id,
                'name'        => $user->laboratoryProfile?->lab_name ?: $user->name,
                'phone'       => $user->phone,
                'address'     => $user->address,
                'description' => $user->laboratoryProfile?->description ?? '',
            ];
        });

        return response()->json(['laboratories' => $laboratories], 200);
    }
}
