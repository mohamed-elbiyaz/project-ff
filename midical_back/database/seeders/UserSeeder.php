<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

// ─────────────────────────────────────────────────────────
// UserSeeder
//
// This seeder creates the first Admin user account.
//
// IMPORTANT: We use Hash::make() for the password.
// NEVER store passwords as plain text in the database!
// Hash::make('password') converts it into a scrambled
// string like: $2y$12$abc123xyz...
// This is called "hashing" and it's secure.
//
// We look up the admin's role_id from the roles table
// so we don't hardcode a number (in case it changes).
// ─────────────────────────────────────────────────────────

class UserSeeder extends Seeder
{
    public function run(): void
    {
        // Step 1: Get the ID of the 'admin' role
        // DB::table('roles')->where('name', 'admin')->value('id')
        // means: "Find the row where name='admin', give me its id"
        $adminRoleId = DB::table('roles')->where('name', 'admin')->value('id');

        if (!$adminRoleId) {
            $this->command->error('❌ Admin role not found! Run RoleSeeder first.');
            return;
        }

        // Step 2: Create the admin user
        DB::table('users')->updateOrInsert(
            ['email' => 'admin@rendezmed.com'],  // Check if this email already exists
            [
                'role_id'    => $adminRoleId,
                'name'       => 'Super Admin',
                'email'      => 'admin@rendezmed.com',
                'password'   => Hash::make('Admin@1234'),  // CHANGE THIS in production!
                'phone'      => '0550000000',
                'is_active'  => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]
        );

        $this->command->info('✅ Admin user created:');
        $this->command->info('   Email    → admin@rendezmed.com');
        $this->command->info('   Password → Admin@1234');
        $this->command->warn('   ⚠️  Change this password after first login!');
    }
}
