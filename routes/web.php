<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\IbcController;
use App\Http\Controllers\MachineController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

/*
|--------------------------------------------------------------------------
| Authentication
|--------------------------------------------------------------------------
*/
Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1');
Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

/*
|--------------------------------------------------------------------------
| Application (requires authentication)
|--------------------------------------------------------------------------
*/
Route::middleware('auth')->group(function () {
    // Main
    Route::get('/', fn () => Inertia::render('Dashboard'))->name('dashboard');

    // Assets Management
    Route::get('/products', fn () => Inertia::render('Products/Index'))
        ->middleware('role.module:products')
        ->name('products.index');
    Route::get('/products/{id}', fn (string $id) => Inertia::render('Products/Show', ['productId' => $id]))
        ->middleware('role.module:products')
        ->name('products.show');

    Route::get('/ibcs', [IbcController::class, 'index'])
        ->middleware('role.module:ibcs')
        ->name('ibcs.index');
    Route::post('/ibcs', [IbcController::class, 'store'])
        ->middleware('role.module:ibcs')
        ->name('ibcs.store');
    Route::get('/ibcs/{id}', [IbcController::class, 'show'])
        ->middleware('role.module:ibcs')
        ->name('ibcs.show');
    Route::patch('/ibcs/{id}/status', [IbcController::class, 'updateStatus'])
        ->middleware('role.module:ibcs')
        ->name('ibcs.status');
    Route::delete('/ibcs/{id}', [IbcController::class, 'destroy'])
        ->middleware('role.module:ibcs')
        ->name('ibcs.destroy');

    Route::get('/machines', [MachineController::class, 'index'])
        ->middleware('role.module:machines')
        ->name('machines.index');
    Route::post('/machines', [MachineController::class, 'store'])
        ->middleware('role.module:machines')
        ->name('machines.store');
    Route::get('/machines/{id}', fn (string $id) => Inertia::render('Machines/Show', ['machineId' => $id]))
        ->middleware('role.module:machines')
        ->name('machines.show');

    Route::get('/raw-materials', fn () => Inertia::render('RawMaterials/Index'))
        ->middleware('role.module:raw-materials')
        ->name('raw-materials.index');
    Route::get('/warehouses', fn () => Inertia::render('Warehouses/Index'))
        ->middleware('role.module:warehouses')
        ->name('warehouses.index');

    // Production Sections
    Route::get('/sections/dispensing', fn () => Inertia::render('Sections/Dispensing'))
        ->middleware('role.module:sections')
        ->name('sections.dispensing');
    Route::get('/sections/granulation', fn () => Inertia::render('Sections/Granulation'))
        ->middleware('role.module:sections')
        ->name('sections.granulation');
    Route::get('/sections/blending', fn () => Inertia::render('Sections/Blending'))
        ->middleware('role.module:sections')
        ->name('sections.blending');
    Route::get('/sections/compression', fn () => Inertia::render('Sections/Compression'))
        ->middleware('role.module:sections')
        ->name('sections.compression');
    Route::get('/sections/coating', fn () => Inertia::render('Sections/Coating'))
        ->middleware('role.module:sections')
        ->name('sections.coating');
    Route::get('/sections/sugar-preparation', fn () => Inertia::render('Sections/SugarPreparation'))
        ->middleware('role.module:sections')
        ->name('sections.sugar-preparation');

    // Planning & Management
    Route::get('/batches', fn () => Inertia::render('Batches/Index'))
        ->middleware('role.module:batches')
        ->name('batches.index');
    Route::get('/batches/{id}', fn (string $id) => Inertia::render('Batches/Show', ['batchId' => $id]))
        ->middleware('role.module:batches')
        ->name('batches.show');

    Route::get('/scheduler', fn () => Inertia::render('Scheduler/Index'))
        ->middleware('role.module:scheduler')
        ->name('scheduler.index');
    Route::get('/calendar', fn () => Inertia::render('Calendar/Index'))
        ->middleware('role.module:calendar')
        ->name('calendar.index');
    Route::get('/reports', fn () => Inertia::render('Reports/Index'))
        ->middleware('role.module:reports')
        ->name('reports.index');
    Route::get('/users', fn () => Inertia::render('Users/Index'))
        ->middleware('role.module:users')
        ->name('users.index');
    Route::get('/activity-logs', fn () => Inertia::render('ActivityLogs/Index'))
        ->middleware('role.module:activity-logs')
        ->name('activity-logs.index');
    Route::get('/settings', fn () => Inertia::render('Settings/Index'))
        ->middleware('role.module:settings')
        ->name('settings.index');
});
