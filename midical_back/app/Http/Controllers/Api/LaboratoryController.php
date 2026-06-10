<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LaboratoryProfile;
use App\Models\Service;
use App\Models\LabRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

// ─────────────────────────────────────────────────────────
// LaboratoryController
//
// Handles profile details, laboratory tests catalog (CRUD),
// and tracking/advancing patient lab order request lifecycles.
// ─────────────────────────────────────────────────────────

class LaboratoryController extends Controller
{
    /**
     * GET PROFILE
     */
    public function getProfile(Request $request)
    {
        $user = $request->user();
        $profile = $user->laboratoryProfile;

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
            'lab_name'    => 'required|string|max:150',
            'description' => 'nullable|string',
        ]);

        $profile = LaboratoryProfile::updateOrCreate(
            ['user_id' => $user->id],
            [
                'lab_name'    => $request->lab_name,
                'description' => $request->description,
            ]
        );

        return response()->json([
            'message' => 'Laboratory profile updated successfully',
            'profile' => $profile
        ], 200);
    }

    /**
     * GET LAB TESTS
     */
    public function getServices(Request $request)
    {
        $user = $request->user();

        $services = Service::where('provider_id', $user->id)
            ->where('type', 'lab')
            ->get();

        return response()->json([
            'tests' => $services
        ], 200);
    }

    /**
     * ADD TEST TO CATALOG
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
            'type'        => 'lab',
        ]);

        return response()->json([
            'message' => 'Lab test added successfully',
            'test'    => $service
        ], 201);
    }

    /**
     * UPDATE TEST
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
            ->where('type', 'lab')
            ->first();

        if (!$service) {
            return response()->json([
                'message' => 'Lab test not found or unauthorized.'
            ], 404);
        }

        $service->update([
            'name'        => $request->name,
            'description' => $request->description,
            'price'       => $request->price,
        ]);

        return response()->json([
            'message' => 'Lab test updated successfully',
            'test'    => $service
        ], 200);
    }

    /**
     * DELETE TEST
     */
    public function deleteService(Request $request, $id)
    {
        $user = $request->user();

        $service = Service::where('id', $id)
            ->where('provider_id', $user->id)
            ->where('type', 'lab')
            ->first();

        if (!$service) {
            return response()->json([
                'message' => 'Lab test not found or unauthorized.'
            ], 404);
        }

        $service->delete();

        return response()->json([
            'message' => 'Lab test deleted successfully'
        ], 200);
    }

    /**
     * GET INCOMING LAB REQUESTS
     */
    public function getRequests(Request $request)
    {
        $user = $request->user();

        // Get requests assigned to this lab, with patient info and list of tests ordered
        $requests = LabRequest::with([
            'patient:id,name,email,phone',
            'tests.service:id,name' // Loads pivot items and their corresponding test details
        ])
        ->where('lab_id', $user->id)
        ->orderBy('requested_date', 'asc')
        ->get();

        return response()->json([
            'requests' => $requests
        ], 200);
    }

    /**
     * UPDATE LAB REQUEST STATUS
     */
    public function updateRequestStatus(Request $request, $id)
    {
        $user = $request->user();

        $request->validate([
            'status' => 'required|in:confirmed,sample_collected,results_ready,cancelled',
        ]);

        $labRequest = LabRequest::where('id', $id)
            ->where('lab_id', $user->id)
            ->first();

        if (!$labRequest) {
            return response()->json([
                'message' => 'Request not found or unauthorized.'
            ], 404);
        }

        $labRequest->update([
            'status' => $request->status
        ]);

        return response()->json([
            'message' => 'Request status updated to ' . $request->status,
            'request' => $labRequest->load([
                'patient:id,name,email,phone',
                'tests.service:id,name'
            ])
        ], 200);
    }
}
