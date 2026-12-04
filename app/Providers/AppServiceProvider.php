<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Vite;
use Illuminate\Validation\Rules\Password;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Vite::prefetch(concurrency: 3);

        Password::defaults(fn () => Password::min(8)->numbers());

        // Rate limiter for email verification resend: 1/min, 5/hour per user
        RateLimiter::for('verification.resend', function ($request) {
            return $request->user()
                ? Limit::perMinute(1)->by($request->user()->id)
                    ->response(fn () => back()->withErrors(['email' => __('Please wait before requesting another verification email.')]))
                : Limit::perMinute(1)->by($request->ip());
        });

        RateLimiter::for('verification.resend.hourly', function ($request) {
            return $request->user()
                ? Limit::perHour(5)->by($request->user()->id)
                : Limit::perHour(5)->by($request->ip());
        });

        // Rate limiter for password reset requests: 5/min per IP
        RateLimiter::for('password.reset', function ($request) {
            return Limit::perMinute(5)->by($request->ip());
        });
    }
}
