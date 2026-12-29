<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class IbcCleaningLog extends Model
{
    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'ibc_id',
        'started_at',
        'completed_at',
        'duration_minutes',
        'previous_batch_code',
        'previous_product_name',
        'cleaning_method',
        'result',
    ];

    protected $casts = [
        'duration_minutes' => 'integer',
    ];

    public function ibc(): BelongsTo
    {
        return $this->belongsTo(Ibc::class);
    }
}
