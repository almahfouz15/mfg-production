<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * One demo account per access level. All share the password "password".
     */
    public function run(): void
    {
        $accounts = [
            [
                'employee_id' => 'EMP-1001',
                'name' => 'Ashraful Alam',
                'email' => 'developer@pharmaplan.erp',
                'role' => UserRole::Developer,
                'department' => 'IT & Systems',
            ],
            [
                'employee_id' => 'EMP-1002',
                'name' => 'Farhana Yasmin',
                'email' => 'supreme@pharmaplan.erp',
                'role' => UserRole::Supreme,
                'department' => 'Plant Management',
            ],
            [
                'employee_id' => 'EMP-1003',
                'name' => 'Tanvir Ahmed',
                'email' => 'manager@pharmaplan.erp',
                'role' => UserRole::Manager,
                'department' => 'Production Planning',
            ],
            [
                'employee_id' => 'EMP-1004',
                'name' => 'Dr. Nusrat Jahan',
                'email' => 'executive@pharmaplan.erp',
                'role' => UserRole::Executive,
                'department' => 'Quality Assurance',
            ],
            [
                'employee_id' => 'EMP-1005',
                'name' => 'Sharmin Akter',
                'email' => 'datacontroller@pharmaplan.erp',
                'role' => UserRole::DataController,
                'department' => 'Master Data Control',
            ],
        ];

        foreach ($accounts as $account) {
            User::updateOrCreate(
                ['email' => $account['email']],
                [
                    'employee_id' => $account['employee_id'],
                    'name' => $account['name'],
                    'password' => Hash::make('password'),
                    'role' => $account['role'],
                    'department' => $account['department'],
                    'status' => 'Active',
                    'email_verified_at' => now(),
                ]
            );
        }
    }
}
