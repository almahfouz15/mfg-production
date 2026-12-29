<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Machine extends Model
{
    /**
     * Production sections keyed by their slug, in display order.
     *
     * @var array<string, string>
     */
    public const SECTION_LABELS = [
        'dispensing' => 'Dispensing',
        'granulation' => 'Granulation',
        'blending' => 'Blending',
        'compression' => 'Compression',
        'coating' => 'Coating',
        'sugar-preparation' => 'Sugar Preparation',
    ];

    /**
     * Suggested ID prefixes per section (e.g. MCH-CMP-09 for compression).
     *
     * @var array<string, string>
     */
    public const SECTION_PREFIXES = [
        'dispensing' => 'DSP',
        'granulation' => 'GRN',
        'blending' => 'BLD',
        'compression' => 'CMP',
        'coating' => 'COT',
        'sugar-preparation' => 'SUG',
    ];

    /**
     * Default equipment sub-type per section, used when an operator registers
     * a machine without specifying a detailed sub-type.
     *
     * @var array<string, string>
     */
    public const SECTION_DEFAULT_SUBTYPES = [
        'dispensing' => 'Dispensing Booth',
        'granulation' => 'Granulation Equipment',
        'blending' => 'Blending Equipment',
        'compression' => 'Rotary Tablet Press',
        'coating' => 'Film Coating Equipment',
        'sugar-preparation' => 'Sugar Processing Equipment',
    ];

    /**
     * Machines use a human-readable composite string primary key
     * (e.g. "MCH-CMP-09-compression").
     */
    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'machine_code',
        'name',
        'section',
        'sub_type',
        'status',
        'capacity_label',
        'qualified_product_ids',
        'current_batch_id',
        'current_batch_code',
        'current_product_name',
        'utilization_pct',
        'last_maintenance_date',
        'next_maintenance_date',
    ];

    protected $casts = [
        'qualified_product_ids' => 'array',
        'utilization_pct' => 'integer',
    ];

    public function maintenanceLogs(): HasMany
    {
        return $this->hasMany(MachineMaintenanceLog::class)->orderByDesc('date')->orderBy('id');
    }

    public function scheduleSlots(): HasMany
    {
        return $this->hasMany(MachineScheduleSlot::class)->orderBy('date')->orderBy('id');
    }

    public function sectionLabel(): string
    {
        return self::SECTION_LABELS[$this->section] ?? $this->section;
    }

    public function availabilityLabel(): string
    {
        return match ($this->status) {
            'Running' => 'Occupied (Current Run)',
            'Idle' => 'Available Immediately',
            'Maintenance' => 'Scheduled PM Window',
            default => 'Breakdown — Repair Active',
        };
    }

    public function nextAvailableAt(): string
    {
        return match ($this->status) {
            'Running' => 'Today 18:30',
            'Idle' => 'Now',
            'Maintenance' => 'Tomorrow 06:00',
            default => 'Tomorrow 14:00 (Est.)',
        };
    }
}
