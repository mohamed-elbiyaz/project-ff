<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

// ─────────────────────────────────────────────────────────
// RoleSeeder
//
// This seeder inserts the 5 roles into the 'roles' table.
//
// We use DB::table()->insert() which is the simplest way.
// It directly runs an SQL INSERT statement.
//
// We use updateOrInsert() instead of plain insert() so that
// if you run the seeder TWICE by accident, it won't crash
// with a "duplicate entry" error. It will just update instead.
// ─────────────────────────────────────────────────────────

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            ['name' => 'admin'],
            ['name' => 'doctor'],
            ['name' => 'patient'],
            ['name' => 'homecare'],
            ['name' => 'laboratory'],
        ];

        foreach ($roles as $role) {
            // updateOrInsert(condition, data)
            // → If a row with this 'name' exists: update it
            // → If not: insert it
            DB::table('roles')->updateOrInsert(
                ['name' => $role['name']], // condition to check
                $role                      // data to insert/update
            );
        }

        $this->command->info('✅ Roles seeded: admin, doctor, patient, homecare, laboratory');
    }
}
