import * as React from 'react';
import { Bell, Calendar, CheckCircle2, Clock, Factory, Save, Sliders } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import { PageHeader } from '@/Components/shared/PageHeader';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Checkbox } from '@/Components/ui/checkbox';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Switch } from '@/Components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/Components/ui/tabs';
import { erpService } from '@/services/erpService';
import type { SystemSettings } from '@/types';

const ALL_DAYS = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export default function SettingsIndex() {
    const [settings, setSettings] = React.useState<SystemSettings>(() => erpService.getSettings());
    const [savedBanner, setSavedBanner] = React.useState(false);

    const handleSave = () => {
        setSavedBanner(true);
        setTimeout(() => setSavedBanner(false), 3000);
    };

    const toggleWorkingDay = (day: string) => {
        setSettings((prev) => ({
            ...prev,
            workingDays: prev.workingDays.includes(day)
                ? prev.workingDays.filter((d) => d !== day)
                : [...prev.workingDays, day],
        }));
    };

    return (
        <AppLayout
            title="Settings"
            breadcrumbs={[{ label: 'Planning & Management' }, { label: 'Settings' }]}
        >
            <div className="space-y-5">
                <PageHeader
                    title="System & Plant Configuration"
                    subtitle="Configure plant defaults, production sections, shift windows, working calendar, alert notifications, and UI preferences."
                    actions={
                        <Button size="sm" onClick={handleSave}>
                            <Save className="h-3.5 w-3.5" />
                            Save Configuration
                        </Button>
                    }
                />

                {savedBanner && (
                    <Card className="border-emerald-200 bg-emerald-50 p-3 flex items-center gap-2 text-xs text-emerald-800">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        <span>Configuration changes saved to local UI state.</span>
                    </Card>
                )}

                <Tabs defaultValue="general">
                    <TabsList>
                        <TabsTrigger value="general">General</TabsTrigger>
                        <TabsTrigger value="sections">Production Sections</TabsTrigger>
                        <TabsTrigger value="shifts">Shift Settings</TabsTrigger>
                        <TabsTrigger value="calendar">Working Calendar</TabsTrigger>
                        <TabsTrigger value="notifications">Notifications</TabsTrigger>
                        <TabsTrigger value="preferences">System Preferences</TabsTrigger>
                    </TabsList>

                    <TabsContent value="general">
                        <Card>
                            <CardHeader>
                                <CardTitle>General Plant &amp; Manufacturing Defaults</CardTitle>
                                <CardDescription>Facility identification and baseline operational policies</CardDescription>
                            </CardHeader>
                            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <Label htmlFor="s-plant">Plant Name</Label>
                                    <Input
                                        id="s-plant"
                                        value={settings.plantName}
                                        onChange={(e) =>
                                            setSettings({ ...settings, plantName: e.target.value })
                                        }
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="s-code">Plant Code</Label>
                                    <Input
                                        id="s-code"
                                        value={settings.plantCode}
                                        onChange={(e) =>
                                            setSettings({ ...settings, plantCode: e.target.value })
                                        }
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="s-mtarget">Monthly Batch Target</Label>
                                    <Input
                                        id="s-mtarget"
                                        type="number"
                                        value={settings.monthlyBatchTarget}
                                        onChange={(e) =>
                                            setSettings({
                                                ...settings,
                                                monthlyBatchTarget: Number(e.target.value),
                                            })
                                        }
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="s-clean">IBC Post-Compression Cleaning (Minutes)</Label>
                                    <Input
                                        id="s-clean"
                                        type="number"
                                        value={settings.ibcPostCompressionCleanMinutes}
                                        onChange={(e) =>
                                            setSettings({
                                                ...settings,
                                                ibcPostCompressionCleanMinutes: Number(e.target.value),
                                            })
                                        }
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="sections">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Factory className="h-4 w-4 text-blue-700" />
                                    Production Sections Configuration
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {settings.sections.map((sec) => (
                                    <div
                                        key={sec.id}
                                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-md border border-slate-200 p-3 text-xs"
                                    >
                                        <div>
                                            <p className="font-semibold text-slate-900">{sec.name}</p>
                                            <p className="text-slate-500">
                                                Supervisor: {sec.supervisor} • Shift Capacity:{' '}
                                                {sec.defaultShiftCapacity} batches/shift
                                            </p>
                                        </div>
                                        <Switch
                                            checked={sec.active}
                                            onCheckedChange={(checked) =>
                                                setSettings((prev) => ({
                                                    ...prev,
                                                    sections: prev.sections.map((s) =>
                                                        s.id === sec.id ? { ...s, active: checked } : s
                                                    ),
                                                }))
                                            }
                                        />
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="shifts">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Clock className="h-4 w-4 text-blue-700" />
                                    Shift Windows
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {settings.shifts.map((sh) => (
                                    <div
                                        key={sh.id}
                                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-md border border-slate-200 p-3 text-xs"
                                    >
                                        <div>
                                            <p className="font-semibold text-slate-900">{sh.name}</p>
                                            <p className="font-mono text-slate-500">
                                                {sh.startTime} – {sh.endTime}
                                            </p>
                                        </div>
                                        <Switch
                                            checked={sh.active}
                                            onCheckedChange={(checked) =>
                                                setSettings((prev) => ({
                                                    ...prev,
                                                    shifts: prev.shifts.map((s) =>
                                                        s.id === sh.id ? { ...s, active: checked } : s
                                                    ),
                                                }))
                                            }
                                        />
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="calendar">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Calendar className="h-4 w-4 text-blue-700" />
                                    Plant Working Calendar
                                </CardTitle>
                                <CardDescription>Select active production days per week</CardDescription>
                            </CardHeader>
                            <CardContent className="flex flex-wrap gap-3">
                                {ALL_DAYS.map((day) => {
                                    const checked = settings.workingDays.includes(day);
                                    return (
                                        <label
                                            key={day}
                                            className="flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-xs font-medium cursor-pointer"
                                        >
                                            <Checkbox
                                                checked={checked}
                                                onCheckedChange={() => toggleWorkingDay(day)}
                                            />
                                            {day}
                                        </label>
                                    );
                                })}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="notifications">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Bell className="h-4 w-4 text-amber-600" />
                                    Operational Alert Triggers
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {(
                                    [
                                        ['rawMaterialShortage', 'Raw Material Shortage Alerts'],
                                        ['machineBreakdown', 'Machine Breakdown & Unplanned Downtime'],
                                        ['ibcCleaningOverdue', 'IBC 90-Minute CIP Cleaning Overdue'],
                                        ['sugarQaPending', 'PFS Processed Sugar Pending QA Release'],
                                        ['urgentBatchDelay', 'Urgent Batch SLA Delay Warning'],
                                        ['scheduleApprovalRequired', 'Schedule Version Pending Human Approval'],
                                    ] as const
                                ).map(([key, label]) => (
                                    <div
                                        key={key}
                                        className="flex items-center justify-between rounded-md border border-slate-200 p-3 text-xs"
                                    >
                                        <span className="font-medium text-slate-800">{label}</span>
                                        <Switch
                                            checked={settings.notifications[key]}
                                            onCheckedChange={(checked) =>
                                                setSettings((prev) => ({
                                                    ...prev,
                                                    notifications: {
                                                        ...prev.notifications,
                                                        [key]: checked,
                                                    },
                                                }))
                                            }
                                        />
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="preferences">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Sliders className="h-4 w-4 text-blue-700" />
                                    System Preferences
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3 text-xs">
                                <div className="flex items-center justify-between rounded-md border border-slate-200 p-3">
                                    <div>
                                        <p className="font-medium text-slate-900">
                                            Require Human Approval Before Activating Schedules
                                        </p>
                                        <p className="text-slate-500">
                                            Prevents automatic publishing from Intelligent Scheduler
                                        </p>
                                    </div>
                                    <Switch
                                        checked={settings.preferences.requireHumanScheduleApproval}
                                        onCheckedChange={(checked) =>
                                            setSettings((prev) => ({
                                                ...prev,
                                                preferences: {
                                                    ...prev.preferences,
                                                    requireHumanScheduleApproval: checked,
                                                },
                                            }))
                                        }
                                    />
                                </div>
                                <div className="flex items-center justify-between rounded-md border border-slate-200 p-3">
                                    <div>
                                        <p className="font-medium text-slate-900">
                                            High-Density Industrial Table Layout
                                        </p>
                                        <p className="text-slate-500">
                                            Optimized row padding for 1,000–1,500 monthly batches
                                        </p>
                                    </div>
                                    <Switch
                                        checked={settings.preferences.compactTableDensity}
                                        onCheckedChange={(checked) =>
                                            setSettings((prev) => ({
                                                ...prev,
                                                preferences: {
                                                    ...prev.preferences,
                                                    compactTableDensity: checked,
                                                },
                                            }))
                                        }
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </AppLayout>
    );
}
