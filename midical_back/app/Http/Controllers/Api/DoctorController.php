<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DoctorProfile;
use App\Models\Appointment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

// ─────────────────────────────────────────────────────────
// DoctorController
//
// Handles profile management and appointment scheduling
// specifically for Doctors.
// ─────────────────────────────────────────────────────────

class DoctorController extends Controller
{
    /**
     * GET DOCTOR PROFILE
     * Returns the doctor's profile data.
     */
    public function getProfile(Request $request)
    {
        $user = $request->user();

        // Load the profile relationship
        $profile = $user->doctorProfile;

        if (!$profile) {
            // Return empty profile layout if not yet created
            return response()->json([
                'message' => 'Profile not found. Please create one.',
                'profile' => null
            ], 200);
        }

        return response()->json([
            'profile' => $profile
        ], 200);
    }

    /**
     * CREATE / UPDATE DOCTOR PROFILE
     * Allows doctor to save their professional info.
     */
    public function updateProfile(Request $request)
    {
        $user = $request->user();

        // 1. Validate incoming professional info
        $request->validate([
            'specialty'        => 'required|string|max:100',
            'bio'              => 'nullable|string',
            'consultation_fee' => 'required|numeric|min:0',
            'available_from'   => 'nullable|date_format:H:i', // Format: HH:MM
            'available_to'     => 'nullable|date_format:H:i|after:available_from',
        ]);

        // 2. Update or insert the profile row
        // updateOrCreate(match_criteria, values)
        // Checks if a row with user_id = $user->id exists.
        // If yes: updates it. If no: creates it.
        $profile = DoctorProfile::updateOrCreate(
            ['user_id' => $user->id],
            [
                'specialty'        => $request->specialty,
                'bio'              => $request->bio,
                'consultation_fee' => $request->consultation_fee,
                'available_from'   => $request->available_from,
                'available_to'     => $request->available_to,
            ]
        );

        return response()->json([
            'message' => 'Doctor profile updated successfully',
            'profile' => $profile
        ], 200);
    }

    /**
     * GET BOOKED APPOINTMENTS
     * Retrieves the doctor's booked appointments with patient details.
     */
    public function getAppointments(Request $request)
    {
        $user = $request->user();

        // Fetch all appointments for this doctor, sorted by latest date/time
        // We load the 'patient' relation so we know who booked it
        $appointments = Appointment::with('patient:id,name,email,phone')
            ->where('doctor_id', $user->id)
            ->orderBy('appointment_date', 'asc')
            ->orderBy('appointment_time', 'asc')
            ->get();

        return response()->json([
            'appointments' => $appointments
        ], 200);
    }

    /**
     * UPDATE APPOINTMENT STATUS
     * Doctor can confirm, cancel, or complete an appointment.
     */
    public function updateAppointmentStatus(Request $request, $id)
    {
        $user = $request->user();

        // 1. Validate status input
        $request->validate([
            'status' => 'required|in:confirmed,completed,cancelled',
        ]);

        // 2. Find the appointment belonging to this doctor
        $appointment = Appointment::where('id', $id)
            ->where('doctor_id', $user->id)
            ->first();

        if (!$appointment) {
            return response()->json([
                'message' => 'Appointment not found or unauthorized.'
            ], 404);
        }

        // 3. Update the status
        $appointment->update([
            'status' => $request->status
        ]);

        return response()->json([
            'message'     => 'Appointment status updated to ' . $request->status,
            'appointment' => $appointment->load('patient:id,name,email,phone')
        ], 200);
    }
}
