<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class IbcTimelineEvent extends Model
{
    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'timestamp',
        'status',
        'location',
        'batch_code',
        'notes',
        'operator',
    ];

    public function ibc(): BelongsTo
    {
        return $this->belongsTo(Ibc::class);
    }
}
