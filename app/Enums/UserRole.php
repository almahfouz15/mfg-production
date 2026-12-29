<?php

namespace App\Enums;

/**
 * Plant ERP access hierarchy — ordered from highest privilege (1) to lowest (5).
 */
enum UserRole: string
{
    case Developer = 'Developer';
    case Supreme = 'Supreme';
    case Manager = 'Manager';
    case Executive = 'Executive';
    case DataController = 'Data Controller';

    /**
     * Privilege level — lower number means more access.
     */
    public function level(): int
    {
        return match ($this) {
            self::Developer => 1,
            self::Supreme => 2,
            self::Manager => 3,
            self::Executive => 4,
            self::DataController => 5,
        };
    }

    /**
     * Can this role access a module owned by $required?
     */
    public function canAccess(self $required): bool
    {
        return $this->level() <= $required->level();
    }

    /**
     * Modules this role may open.
     *
     * @return list<string>
     */
    public function modules(): array
    {
        return match ($this) {
            self::Developer => [
                'dashboard', 'products', 'ibcs', 'machines', 'raw-materials', 'warehouses',
                'sections', 'batches', 'scheduler', 'calendar', 'reports', 'users',
                'activity-logs', 'settings',
            ],
            self::Supreme => [
                'dashboard', 'products', 'ibcs', 'machines', 'raw-materials', 'warehouses',
                'sections', 'batches', 'scheduler', 'calendar', 'reports', 'users',
                'activity-logs', 'settings',
            ],
            self::Manager => [
                'dashboard', 'products', 'ibcs', 'machines', 'raw-materials', 'warehouses',
                'sections', 'batches', 'scheduler', 'calendar', 'reports', 'activity-logs',
            ],
            self::Executive => [
                'dashboard', 'products', 'ibcs', 'machines', 'warehouses',
                'batches', 'scheduler', 'calendar', 'reports', 'activity-logs',
            ],
            self::DataController => [
                'dashboard', 'products', 'raw-materials', 'warehouses', 'batches',
                'calendar', 'activity-logs',
            ],
        };
    }

    /**
     * Short description shown on the login screen.
     */
    public function description(): string
    {
        return match ($this) {
            self::Developer => 'Full system access, user provisioning and code-level controls.',
            self::Supreme => 'Plant-wide operational authority and configuration.',
            self::Manager => 'Production planning, scheduling and asset operations.',
            self::Executive => 'Read-only oversight, dashboards and reporting.',
            self::DataController => 'Master data entry for materials, products and batches.',
        };
    }

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_map(fn (self $role) => $role->value, self::cases());
    }
}
