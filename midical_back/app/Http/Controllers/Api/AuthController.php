<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Role;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;

// ─────────────────────────────────────────────────────────
// AuthController
//
// This controller handles Register, Login, and Logout APIs.
//
// Every function returns a JSON response, which the React
// frontend can easily read.
// ─────────────────────────────────────────────────────────

class AuthController extends Controller
{
    /**
     * REGISTER API
     * Only Patients can register using this public API.
     * Doctors, Labs, and Home Care are created by Admin or
     * set up with profiles.
     */
    public function register(Request $request)
    {
        // 1. Validate incoming data
        $request->validate([
            'name'     => 'required|string|max:100',
            'email'    => 'required|string|email|max:150|unique:users',
            'password' => 'required|string|min:6|confirmed', // 'confirmed' checks for 'password_confirmation'
            'phone'    => 'nullable|string|max:20',
            'address'  => 'nullable|string',
            'role'     => 'nullable|string|in:patient,doctor,homecare,laboratory',
        ]);

        // 2. Find the ID of the requested role (default to patient)
        $roleName = $request->input('role', 'patient');
        $role = Role::where('name', $roleName)->first();

        if (!$role) {
            return response()->json([
                'message' => 'Role "' . $roleName . '" not found in the database. Run seeders.'
            ], 500);
        }

        // 3. Create the user
        $user = User::create([
            'role_id'   => $role->id,
            'name'      => $request->name,
            'email'     => $request->email,
            'password'  => Hash::make($request->password), // Hash the password!
            'phone'     => $request->phone,
            'address'   => $request->address,
            'is_active' => true,
        ]);

        // 4. Generate token for the user immediately
        $token = $user->createToken('auth_token')->plainTextToken;

        // 5. Return user and token to frontend
        return response()->json([
            'message'      => 'User registered successfully',
            'user'         => $user->load('role'),
            'access_token' => $token,
            'token_type'   => 'Bearer',
        ], 201);
    }

    /**
     * LOGIN API
     * Validates credentials and returns a login token.
     */
    public function login(Request $request)
    {
        // 1. Validate email and password inputs
        $request->validate([
            'email'    => 'required|email',
            'password' => 'required|string',
        ]);

        // 2. Find the user by email
        $user = User::where('email', $request->email)->first();

        // 3. Check credentials and if active
        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json([
                'message' => 'Invalid email or password'
            ], 401);
        }

        if (!$user->is_active) {
            return response()->json([
                'message' => 'Your account has been disabled by the admin.'
            ], 403);
        }

        // 4. Generate a Sanctum Token
        $token = $user->createToken('auth_token')->plainTextToken;

        // 5. Send user info (loaded with role) and token to frontend
        return response()->json([
            'message'      => 'Login successful',
            'user'         => $user->load('role'),
            'access_token' => $token,
            'token_type'   => 'Bearer',
        ], 200);
    }

    /**
     * LOGOUT API
     * Deletes/revokes the current token.
     */
    public function logout(Request $request)
    {
        // Revoke the token that was used to authenticate the current request
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Logged out successfully'
        ], 200);
    }

    /**
     * GET LOGGED IN USER
     * Helper endpoint for frontend to check if token is valid.
     */
    public function me(Request $request)
    {
        return response()->json([
            'user' => $request->user()->load('role')
        ], 200);
    }
}
