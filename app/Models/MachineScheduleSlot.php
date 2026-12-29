<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MachineScheduleSlot extends Model
{
    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'machine_id',
        'date',
        'shift',
        'batch_code',
        'product_name',
        'slot_type',
        'utilization_pct',
    ];

    protected $casts = [
        'utilization_pct' => 'integer',
    ];

    public function machine(): BelongsTo
    {
        return $this->belongsTo(Machine::class);
    }
}
