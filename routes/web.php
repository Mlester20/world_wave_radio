<?php

use App\Http\Controllers\DiscoverController;
use App\Http\Controllers\FavoriteController;
use App\Http\Controllers\LegalController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\RecentlyPlayedController;
use App\Http\Controllers\StationClickController;
use Illuminate\Support\Facades\Route;

Route::get('/', [DiscoverController::class, 'index'])->name('home');

Route::get('/discover', [DiscoverController::class, 'index'])->name('discover');

// History is stored in the browser, so guests can use it too
Route::get('/recently-played', [RecentlyPlayedController::class, 'index'])->name('recent');

Route::post('/radio/click/{stationUuid}', StationClickController::class)
    ->whereUuid('stationUuid')
    ->middleware('throttle:60,1')
    ->name('radio.click');

Route::get('/terms', [LegalController::class, 'terms'])->name('terms');
Route::get('/privacy', [LegalController::class, 'privacy'])->name('privacy');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    // Throttled because changing the email sends a message
    Route::patch('/profile', [ProfileController::class, 'update'])
        ->middleware('throttle:6,1')
        ->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    Route::middleware('verified')->group(function () {
        Route::get('/favorites', [FavoriteController::class, 'index'])->name('favorites.index');
        Route::post('/favorites', [FavoriteController::class, 'store'])->name('favorites.store');
        Route::delete('/favorites/{stationUuid}', [FavoriteController::class, 'destroy'])->name('favorites.destroy');
    });
});

require __DIR__.'/auth.php';
