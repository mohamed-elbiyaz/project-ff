<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

// ─────────────────────────────────────────────────────────
// DatabaseSeeder
//
// This is the MAIN seeder — the one Laravel runs when you do:
//   php artisan db:seed
//
// Think of it as a "playlist" that calls other seeders
// in the correct ORDER:
//   1. RoleSeeder first  → because users need roles to exist
//   2. UserSeeder second → because it needs the admin role ID
// ─────────────────────────────────────────────────────────

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            RoleSeeder::class,  // Must run first!
            UserSeeder::class,  // Runs second (needs roles)
        ]);
    }
}
