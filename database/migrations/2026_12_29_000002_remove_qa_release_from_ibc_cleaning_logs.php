<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Drop the QA verification column from the cleaning log.
        Schema::table('ibc_cleaning_logs', function (Blueprint $table) {
            $table->dropColumn('qa_verified_by');
        });

        // Swab-based results become plain cleaning-cycle results.
        DB::table('ibc_cleaning_logs')->where('result', 'Pending Swab')->update(['result' => 'In Progress']);
        DB::table('ibc_cleaning_logs')->where('result', 'Passed')->update(['result' => 'Completed']);
    }

    public function down(): void
    {
        Schema::table('ibc_cleaning_logs', function (Blueprint $table) {
            $table->string('qa_verified_by')->nullable();
        });

        DB::table('ibc_cleaning_logs')->where('result', 'In Progress')->update(['result' => 'Pending Swab']);
        DB::table('ibc_cleaning_logs')->where('result', 'Completed')->update(['result' => 'Passed']);
    }
};
