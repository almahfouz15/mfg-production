<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class IbcAssignmentLog extends Model
{
    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'ibc_id',
        'batch_code',
        'product_name',
        'assigned_at',
        'released_at',
        'stages_covered',
    ];

    public function ibc(): BelongsTo
    {
        return $this->belongsTo(Ibc::class);
    }
}
