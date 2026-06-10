<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

// ─────────────────────────────────────────────────────────
// Role Model
//
// Represents one row in the 'roles' table.
//
// The relationship here is the reverse of User:
//   Role HAS MANY Users
//   User BELONGS TO one Role
// ─────────────────────────────────────────────────────────

class Role extends Model
{
    protected $fillable = ['name'];

    /**
     * A role can belong to MANY users.
     * Usage: $role->users  → all users with this role
     */
    public function users()
    {
        return $this->hasMany(User::class);
    }
}
