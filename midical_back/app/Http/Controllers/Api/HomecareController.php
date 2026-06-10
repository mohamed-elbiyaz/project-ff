<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\HomecareProfile;
use App\Models\Service;
use App\Models\HomecareRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

// ─────────────────────────────────────────────────────────
// HomecareController
//
// Handles profile setup, services catalog CRUD, and patient
// visit request tracking for Home Care providers.
// ─────────────────────────────────────────────────────────

class HomecareController extends Controller
{
    /**
     * GET PROFILE
     */
    public function getProfile(Request $request)
    {
        $user = $request->user();
        $profile = $user->homecareProfile;

        return response()->json([
            'profile' => $profile
        ], 200);
    }

    /**
     * CREATE / UPDATE PROFILE
     */
    public function updateProfile(Request $request)
    {
        $user = $request->user();

        $request->validate([
            'service_area' => 'required|string|max:200',
            'description'  => 'nullable|string',
        ]);

        $profile = HomecareProfile::updateOrCreate(
            ['user_id' => $user->id],
            [
                'service_area' => $request->service_area,
                'description'  => $request->description,
            ]
        );

        return response()->json([
            'message' => 'Home care profile updated successfully',
            'profile' => $profile
        ], 200);
    }

    /**
     * GET SERVICES CATALOG
     */
    public function getServices(Request $request)
    {
        $user = $request->user();

        // Get all services belonging to this provider
        $services = Service::where('provider_id', $user->id)
            ->where('type', 'homecare')
            ->get();

        return response()->json([
            'services' => $services
        ], 200);
    }

    /**
     * ADD SERVICE TO CATALOG
     */
    public function addService(Request $request)
    {
        $user = $request->user();

        $request->validate([
            'name'        => 'required|string|max:150',
            'description' => 'nullable|string',
            'price'       => 'required|numeric|min:0',
        ]);

        $service = Service::create([
            'provider_id' => $user->id,
            'name'        => $request->name,
            'description' => $request->description,
            'price'       => $request->price,
            'type'        => 'homecare',
        ]);

        return response()->json([
            'message' => 'Service added successfully',
            'service' => $service
        ], 201);
    }

    /**
     * UPDATE SERVICE
     */
    public function updateService(Request $request, $id)
    {
        $user = $request->user();

        $request->validate([
            'name'        => 'required|string|max:150',
            'description' => 'nullable|string',
            'price'       => 'required|numeric|min:0',
        ]);

        $service = Service::where('id', $id)
            ->where('provider_id', $user->id)
            ->first();

        if (!$service) {
            return response()->json([
                'message' => 'Service not found or unauthorized.'
            ], 404);
        }

        $service->update([
            'name'        => $request->name,
            'description' => $request->description,
            'price'       => $request->price,
        ]);

        return response()->json([
            'message' => 'Service updated successfully',
            'service' => $service
        ], 200);
    }

    /**
     * DELETE SERVICE
     */
    public function deleteService(Request $request, $id)
    {
        $user = $request->user();

        $service = Service::where('id', $id)
            ->where('provider_id', $user->id)
            ->first();

        if (!$service) {
            return response()->json([
                'message' => 'Service not found or unauthorized.'
            ], 404);
        }

        // Deleting the service
        $service->delete();

        return response()->json([
            'message' => 'Service deleted successfully'
        ], 200);
    }

    /**
     * GET VISIT REQUESTS
     */
    public function getRequests(Request $request)
    {
        $user = $request->user();

        // Get requests assigned to this provider
        $requests = HomecareRequest::with([
            'patient:id,name,email,phone',
            'service:id,name,price'
        ])
        ->where('provider_id', $user->id)
        ->orderBy('requested_date', 'asc')
        ->get();

        return response()->json([
            'requests' => $requests
        ], 200);
    }

    /**
     * UPDATE REQUEST STATUS
     */
    public function updateRequestStatus(Request $request, $id)
    {
        $user = $request->user();

        $request->validate([
            'status' => 'required|in:confirmed,completed,cancelled',
        ]);

        $homecareRequest = HomecareRequest::where('id', $id)
            ->where('provider_id', $user->id)
            ->first();

        if (!$homecareRequest) {
            return response()->json([
                'message' => 'Request not found or unauthorized.'
            ], 404);
        }

        $homecareRequest->update([
            'status' => $request->status
        ]);

        return response()->json([
            'message' => 'Request status updated to ' . $request->status,
            'request' => $homecareRequest->load([
                'patient:id,name,email,phone',
                'service:id,name,price'
            ])
        ], 200);
    }
}
