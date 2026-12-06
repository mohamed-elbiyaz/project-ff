<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Appointment;
use App\Models\HomecareRequest;
use App\Models\LabRequest;
use App\Models\LabRequestTest;
use App\Models\Service;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;

class PatientDashboardController extends Controller
{
    /**
     * List all active services grouped by type.
     */
    public function listServices()
    {
        $doctors = Service::where('type', 'doctor')->get();
        $homecares = Service::where('type', 'homecare')->get();
        $labs = Service::where('type', 'lab')->get();
        return response()->json([
            'doctors'   => $doctors,
            'homecares' => $homecares,
            'labs'      => $labs,
        ], 200);
    }

    /**
     * Book a doctor appointment for the authenticated patient.
     */
    public function bookAppointment(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'doctor_id' => 'required|exists:users,id',
            'appointment_date' => 'required|date|after:today',
            'appointment_time' => 'required',
            'notes' => 'nullable|string',
        ]);
        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }
        $patient = $request->user();
        $appointment = Appointment::create([
            'patient_id' => $patient->id,
            'doctor_id' => $request->doctor_id,
            'appointment_date' => $request->appointment_date,
            'appointment_time' => $request->appointment_time,
            'status' => 'pending',
            'notes' => $request->notes,
        ]);
        return response()->json(['message' => 'Appointment booked', 'appointment' => $appointment], 201);
    }

    /**
     * Request a home‑care visit.
     */
    public function requestHomecare(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'provider_id' => 'required|exists:users,id',
            'service_id' => 'required|exists:services,id',
            'address' => 'required|string',
            'requested_date' => 'required|date|after:today',
            'requested_time' => 'required',
            'notes' => 'nullable|string',
        ]);
        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }
        $patient = $request->user();
        $homecare = HomecareRequest::create([
            'patient_id' => $patient->id,
            'provider_id' => $request->provider_id,
            'service_id' => $request->service_id,
            'address' => $request->address,
            'requested_date' => $request->requested_date,
            'requested_time' => $request->requested_time,
            'status' => 'pending',
            'notes' => $request->notes,
        ]);
        return response()->json(['message' => 'Home‑care request created', 'request' => $homecare], 201);
    }

    /**
     * Order laboratory tests.
     */
    public function orderLabTest(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'lab_id' => 'required|exists:users,id',
            'tests' => 'required|array|min:1',
            'tests.*' => 'exists:services,id',
            'notes' => 'nullable|string',
        ]);
        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }
        $patient = $request->user();
        $labRequest = LabRequest::create([
            'patient_id' => $patient->id,
            'lab_id' => $request->lab_id,
            'status' => 'pending',
            'requested_date' => now(),
            'notes' => $request->notes,
        ]);
        // Attach each test via pivot model
        foreach ($request->tests as $serviceId) {
            $service = Service::find($serviceId);
            if ($service) {
                LabRequestTest::create([
                    'lab_request_id' => $labRequest->id,
                    'service_id' => $service->id,
                    'price_at_time' => $service->price,
                ]);
            }
        }
        return response()->json(['message' => 'Lab request created', 'request' => $labRequest->load('tests.service')], 201);
    }

    /**
     * Return a consolidated view of the patient’s own requests.
     */
    public function myRequests(Request $request)
    {
        $patientId = $request->user()->id;
        $appointments = Appointment::where('patient_id', $patientId)->with('doctor.doctorProfile')->get();
        $homecares = HomecareRequest::where('patient_id', $patientId)->with(['provider', 'service'])->get();
        $labRequests = LabRequest::where('patient_id', $patientId)->with(['tests.service', 'lab'])->get();
        return response()->json([
            'appointments' => $appointments,
            'homecares'    => $homecares,
            'lab_requests' => $labRequests,
        ], 200);
    }
}
