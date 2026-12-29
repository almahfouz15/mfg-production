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
        Schema::create('ibcs', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('ibc_code')->unique();
            $table->string('size');
            $table->string('status')->default('Available');
            $table->string('current_location');
            $table->string('current_section');
            $table->string('assigned_batch_id')->nullable();
            $table->string('assigned_batch_code')->nullable();
            $table->string('assigned_product_name')->nullable();
            $table->string('compatibility_group');
            $table->json('compatible_product_types');
            $table->string('last_cleaning_at');
            $table->string('cleaning_started_at')->nullable();
            $table->unsignedInteger('cleaning_duration_minutes')->default(90);
            $table->unsignedInteger('cleaning_remaining_minutes')->nullable();
            $table->string('next_available_time');
            $table->boolean('post_compression_clean_required')->default(true);
            $table->timestamps();

            $table->index('status');
            $table->index('size');
        });

        Schema::create('ibc_timeline_events', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('ibc_id');
            $table->foreign('ibc_id')->references('id')->on('ibcs')->cascadeOnDelete();
            $table->string('timestamp');
            $table->string('status');
            $table->string('location');
            $table->string('batch_code')->nullable();
            $table->text('notes');
            $table->string('operator');
            $table->timestamps();
        });

        Schema::create('ibc_cleaning_logs', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('ibc_id');
            $table->foreign('ibc_id')->references('id')->on('ibcs')->cascadeOnDelete();
            $table->string('started_at');
            $table->string('completed_at')->nullable();
            $table->unsignedInteger('duration_minutes');
            $table->string('previous_batch_code')->nullable();
            $table->string('previous_product_name')->nullable();
            $table->string('cleaning_method');
            $table->string('qa_verified_by');
            $table->string('result');
            $table->timestamps();
        });

        Schema::create('ibc_assignment_logs', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('ibc_id');
            $table->foreign('ibc_id')->references('id')->on('ibcs')->cascadeOnDelete();
            $table->string('batch_code');
            $table->string('product_name');
            $table->string('assigned_at');
            $table->string('released_at')->nullable();
            $table->string('stages_covered');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('ibc_assignment_logs');
        Schema::dropIfExists('ibc_cleaning_logs');
        Schema::dropIfExists('ibc_timeline_events');
        Schema::dropIfExists('ibcs');
    }
};
