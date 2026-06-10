<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Service;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class AdminController extends Controller
{
    // ---------- USER MANAGEMENT ----------
    public function listUsers(Request $request)
    {
        $users = User::with('role')->paginate(20);
        return response()->json($users, 200);
    }

    public function createUser(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:8|confirmed',
            'role_id' => 'required|exists:roles,id',
        ]);
        $validated['password'] = Hash::make($validated['password']);
        $user = User::create($validated);
        return response()->json(['message' => 'User created', 'user' => $user], 201);
    }

    public function updateUser(Request $request, $id)
    {
        $user = User::findOrFail($id);
        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'email' => 'sometimes|email|unique:users,email,' + $id,
            'password' => 'sometimes|string|min:8|confirmed',
            'role_id' => 'sometimes|exists:roles,id',
        ]);
        if (isset($validated['password'])) {
            $validated['password'] = Hash::make($validated['password']);
        }
        $user->update($validated);
        return response()->json(['message' => 'User updated', 'user' => $user], 200);
    }

    public function deleteUser(Request $request, $id)
    {
        $user = User::findOrFail($id);
        $user->delete();
        return response()->json(['message' => 'User deleted'], 200);
    }

    // ---------- SERVICE MANAGEMENT ----------
    public function listServices(Request $request)
    {
        $services = Service::paginate(20);
        return response()->json($services, 200);
    }

    public function createService(Request $request)
    {
        $validated = $request->validate([
            'provider_id' => 'required|exists:users,id',
            'name' => 'required|string|max:150',
            'description' => 'nullable|string',
            'price' => 'required|numeric|min:0',
            'type' => 'required|in:doctor,homecare,lab',
        ]);
        $service = Service::create($validated);
        return response()->json(['message' => 'Service created', 'service' => $service], 201);
    }

    public function updateService(Request $request, $id)
    {
        $service = Service::findOrFail($id);
        $validated = $request->validate([
            'name' => 'sometimes|string|max:150',
            'description' => 'sometimes|nullable|string',
            'price' => 'sometimes|numeric|min:0',
            'type' => 'sometimes|in:doctor,homecare,lab',
        ]);
        $service->update($validated);
        return response()->json(['message' => 'Service updated', 'service' => $service], 200);
    }

    public function deleteService(Request $request, $id)
    {
        $service = Service::findOrFail($id);
        $service->delete();
        return response()->json(['message' => 'Service deleted'], 200);
    }
}
?>
