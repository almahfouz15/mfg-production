<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Maps the Machine aggregate to the exact Machine shape the React pages consume
 * (resources/js/types/machine.ts).
 */
class MachineResource extends JsonResource
{
    /**
     * Machine props are consumed as plain objects/arrays by the React pages,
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
            'machineCode' => $this->machine_code,
            'name' => $this->name,
            'sectionId' => $this->section,
            'sectionLabel' => $this->sectionLabel(),
            'subType' => $this->sub_type,
            'status' => $this->status,
            'capacityLabel' => $this->capacity_label,
            'qualifiedProductIds' => $this->qualified_product_ids ?? [],
            'currentBatchId' => $this->current_batch_id,
            'currentBatchCode' => $this->current_batch_code,
            'currentProductName' => $this->current_product_name,
            'availabilityLabel' => $this->availabilityLabel(),
            'nextAvailableAt' => $this->nextAvailableAt(),
            'utilizationPct' => (int) $this->utilization_pct,
            'lastMaintenanceDate' => $this->last_maintenance_date,
            'nextMaintenanceDate' => $this->next_maintenance_date,
            'maintenanceLogs' => $this->whenLoaded(
                'maintenanceLogs',
                fn () => $this->maintenanceLogs->map(fn ($log) => [
                    'id' => $log->id,
                    'date' => $log->date,
                    'type' => $log->type,
                    'summary' => $log->summary,
                    'technician' => $log->technician,
                    'downtimeMinutes' => $log->downtime_minutes,
                    'status' => $log->status,
                ])->values()->all(),
                []
            ),
            'scheduleSlots' => $this->whenLoaded(
                'scheduleSlots',
                fn () => $this->scheduleSlots->map(fn ($slot) => [
                    'id' => $slot->id,
                    'date' => $slot->date,
                    'shift' => $slot->shift,
                    'batchCode' => $slot->batch_code,
                    'productName' => $slot->product_name,
                    'slotType' => $slot->slot_type,
                    'utilizationPct' => $slot->utilization_pct,
                ])->values()->all(),
                []
            ),
        ];
    }
}
