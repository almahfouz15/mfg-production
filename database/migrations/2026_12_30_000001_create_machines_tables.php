<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('machines', function (Blueprint $table) {
            // Composite identifier "<MACHINE ID>-<SECTION>", e.g. "MCH-CMP-09-compression".
            $table->string('id')->primary();
            $table->string('machine_code');
            $table->string('name');
            $table->string('section');
            $table->string('sub_type');
            $table->string('status')->default('Idle');
            $table->string('capacity_label');
            $table->json('qualified_product_ids');
            $table->string('current_batch_id')->nullable();
            $table->string('current_batch_code')->nullable();
            $table->string('current_product_name')->nullable();
            $table->unsignedTinyInteger('utilization_pct')->default(0);
            $table->string('last_maintenance_date');
            $table->string('next_maintenance_date');
            $table->timestamps();

            $table->index('machine_code');
            $table->index('section');
            $table->index('status');
        });

        Schema::create('machine_maintenance_logs', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('machine_id');
            $table->foreign('machine_id')->references('id')->on('machines')->cascadeOnDelete();
            $table->string('date');
            $table->string('type');
            $table->text('summary');
            $table->string('technician');
            $table->unsignedInteger('downtime_minutes');
            $table->string('status');
            $table->timestamps();

            $table->index('machine_id');
        });

        Schema::create('machine_schedule_slots', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('machine_id');
            $table->foreign('machine_id')->references('id')->on('machines')->cascadeOnDelete();
            $table->string('date');
            $table->string('shift');
            $table->string('batch_code')->nullable();
            $table->string('product_name')->nullable();
            $table->string('slot_type');
            $table->unsignedTinyInteger('utilization_pct')->default(0);
            $table->timestamps();

            $table->index('machine_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('machine_schedule_slots');
        Schema::dropIfExists('machine_maintenance_logs');
        Schema::dropIfExists('machines');
    }
};
