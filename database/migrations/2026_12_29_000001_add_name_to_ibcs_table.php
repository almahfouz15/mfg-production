<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('ibcs', function (Blueprint $table) {
            $table->string('name')->nullable()->after('ibc_code');
        });

        // Backfill names for existing rows: "SS 1000 IBC"
        DB::table('ibcs')->orderBy('id')->each(function ($row) {
            DB::table('ibcs')->where('id', $row->id)->update([
                'name' => 'SS '.str_replace('L', '', $row->size).' IBC',
            ]);
        });
    }

    public function down(): void
    {
        Schema::table('ibcs', function (Blueprint $table) {
            $table->dropColumn('name');
        });
    }
};
