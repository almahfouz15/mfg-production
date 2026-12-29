<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Maps the Ibc aggregate to the exact IbcRecord shape the React pages consume
 * (resources/js/types/ibc.ts).
 */
class IbcResource extends JsonResource
{
    /**
     * IBC props are consumed as plain objects/arrays by the React pages,
     * so the default "data" wrapper is disabled.
     */
    public static $wrap = null;

    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'ibcCode' => $this->ibc_code,
            'name' => $this->name,
            'size' => $this->size,
            'status' => $this->status,
            'currentLocation' => $this->current_location,
            'currentSection' => $this->current_section,
            'assignedBatchId' => $this->assigned_batch_id,
            'assignedBatchCode' => $this->assigned_batch_code,
            'assignedProductName' => $this->assigned_product_name,
            'compatibilityGroup' => $this->compatibility_group,
            'compatibleProductTypes' => $this->compatible_product_types,
            'lastCleaningAt' => $this->last_cleaning_at,
            'cleaningStartedAt' => $this->cleaning_started_at,
            'cleaningDurationMinutes' => $this->cleaning_duration_minutes,
            'cleaningRemainingMinutes' => $this->cleaning_remaining_minutes,
            'nextAvailableTime' => $this->next_available_time,
            'postCompressionCleanRequired' => $this->post_compression_clean_required,
            'timeline' => $this->whenLoaded(
                'timelineEvents',
                fn () => $this->timelineEvents->map(fn ($event) => [
                    'id' => $event->id,
                    'timestamp' => $event->timestamp,
                    'status' => $event->status,
                    'location' => $event->location,
                    'batchCode' => $event->batch_code,
                    'notes' => $event->notes,
                    'operator' => $event->operator,
                ])->values()->all(),
                []
            ),
            'cleaningHistory' => $this->whenLoaded(
                'cleaningLogs',
                fn () => $this->cleaningLogs->map(fn ($log) => [
                    'id' => $log->id,
                    'startedAt' => $log->started_at,
                    'completedAt' => $log->completed_at,
                    'durationMinutes' => $log->duration_minutes,
                    'previousBatchCode' => $log->previous_batch_code,
                    'previousProductName' => $log->previous_product_name,
                    'cleaningMethod' => $log->cleaning_method,
                    'result' => $log->result,
                ])->values()->all(),
                []
            ),
            'assignmentHistory' => $this->whenLoaded(
                'assignmentLogs',
                fn () => $this->assignmentLogs->map(fn ($log) => [
                    'id' => $log->id,
                    'batchCode' => $log->batch_code,
                    'productName' => $log->product_name,
                    'assignedAt' => $log->assigned_at,
                    'releasedAt' => $log->released_at,
                    'stagesCovered' => $log->stages_covered,
                ])->values()->all(),
                []
            ),
        ];
    }
}
