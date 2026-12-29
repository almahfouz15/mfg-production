<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Ibc extends Model
{
    /**
     * IBCs use a human-readable string primary key (e.g. "IBC-001").
     */
    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'ibc_code',
        'name',
        'size',
        'status',
        'current_location',
        'current_section',
        'assigned_batch_id',
        'assigned_batch_code',
        'assigned_product_name',
        'compatibility_group',
        'compatible_product_types',
        'last_cleaning_at',
        'cleaning_started_at',
        'cleaning_duration_minutes',
        'cleaning_remaining_minutes',
        'next_available_time',
        'post_compression_clean_required',
    ];

    protected $casts = [
        'compatible_product_types' => 'array',
        'cleaning_duration_minutes' => 'integer',
        'cleaning_remaining_minutes' => 'integer',
        'post_compression_clean_required' => 'boolean',
    ];

    public function timelineEvents(): HasMany
    {
        return $this->hasMany(IbcTimelineEvent::class)->orderByDesc('timestamp');
    }

    public function cleaningLogs(): HasMany
    {
        return $this->hasMany(IbcCleaningLog::class)->orderByDesc('started_at');
    }

    public function assignmentLogs(): HasMany
    {
        return $this->hasMany(IbcAssignmentLog::class)->orderByDesc('assigned_at');
    }
}
