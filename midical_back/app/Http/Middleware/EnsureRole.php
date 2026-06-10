<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

// ─────────────────────────────────────────────────────────
// EnsureRole Middleware
//
// A Middleware acts as a security guard for routes.
// Before Laravel allows a request to reach a controller,
// this middleware checks if the logged-in user has the
// correct role.
//
// Usage in routes:
//   Route::middleware('role:doctor')->group(...)
// ─────────────────────────────────────────────────────────

class EnsureRole
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     * @param  string  $role  The role name we require (e.g. 'doctor')
     */
    public function handle(Request $request, Closure $next, string $role): Response
    {
        $user = $request->user();

        // 1. Check if the user is logged in
        if (!$user) {
            return response()->json([
                'message' => 'Unauthenticated.'
            ], 401);
        }

        // 2. Check if the user's role matches the required role
        // We load the role relationship if it's not already loaded
        if (!$user->relationLoaded('role')) {
            $user->load('role');
        }

        if ($user->role->name !== $role) {
            return response()->json([
                'message' => 'Unauthorized. Only users with role "' . $role . '" can perform this action.'
            ], 403);
        }

        // 3. If correct, let the request proceed to the controller
        return $next($request);
    }
}
