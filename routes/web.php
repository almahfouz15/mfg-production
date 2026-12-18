<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// Main
Route::get('/', fn () => Inertia::render('Dashboard'))->name('dashboard');

// Assets Management
Route::get('/products', fn () => Inertia::render('Products/Index'))->name('products.index');
Route::get('/products/{id}', fn (string $id) => Inertia::render('Products/Show', ['productId' => $id]))->name('products.show');

Route::get('/ibcs', fn () => Inertia::render('Ibcs/Index'))->name('ibcs.index');
Route::get('/ibcs/{id}', fn (string $id) => Inertia::render('Ibcs/Show', ['ibcId' => $id]))->name('ibcs.show');

Route::get('/machines', fn () => Inertia::render('Machines/Index'))->name('machines.index');
Route::get('/machines/{id}', fn (string $id) => Inertia::render('Machines/Show', ['machineId' => $id]))->name('machines.show');

Route::get('/raw-materials', fn () => Inertia::render('RawMaterials/Index'))->name('raw-materials.index');
Route::get('/warehouses', fn () => Inertia::render('Warehouses/Index'))->name('warehouses.index');

// Production Sections
Route::get('/sections/dispensing', fn () => Inertia::render('Sections/Dispensing'))->name('sections.dispensing');
Route::get('/sections/granulation', fn () => Inertia::render('Sections/Granulation'))->name('sections.granulation');
Route::get('/sections/blending', fn () => Inertia::render('Sections/Blending'))->name('sections.blending');
Route::get('/sections/compression', fn () => Inertia::render('Sections/Compression'))->name('sections.compression');
Route::get('/sections/coating', fn () => Inertia::render('Sections/Coating'))->name('sections.coating');
Route::get('/sections/sugar-preparation', fn () => Inertia::render('Sections/SugarPreparation'))->name('sections.sugar-preparation');

// Planning & Management
Route::get('/batches', fn () => Inertia::render('Batches/Index'))->name('batches.index');
Route::get('/batches/{id}', fn (string $id) => Inertia::render('Batches/Show', ['batchId' => $id]))->name('batches.show');

Route::get('/scheduler', fn () => Inertia::render('Scheduler/Index'))->name('scheduler.index');
Route::get('/calendar', fn () => Inertia::render('Calendar/Index'))->name('calendar.index');
Route::get('/reports', fn () => Inertia::render('Reports/Index'))->name('reports.index');
Route::get('/users', fn () => Inertia::render('Users/Index'))->name('users.index');
Route::get('/activity-logs', fn () => Inertia::render('ActivityLogs/Index'))->name('activity-logs.index');
Route::get('/settings', fn () => Inertia::render('Settings/Index'))->name('settings.index');
