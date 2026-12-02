<?php

namespace App\Http\Helpers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

class SafeRedirect
{
    /**
     * Get the safe redirect URL after authentication.
     * Returns the previous URL unless it's an auth route, then returns discover.
     */
    public static function afterAuth(Request $request): string
    {
        $previous = $request->headers->get('referer') ?? $request->session()->get('url.intended');

        if ($previous && self::isAuthRoute($previous)) {
            return route('discover', absolute: false);
        }

        return $previous ?? route('discover', absolute: false);
    }

    /**
     * Check if the given URL is an auth route that should not be redirected back to.
     */
    protected static function isAuthRoute(string $url): bool
    {
        try {
            $path = parse_url($url, PHP_URL_PATH);
            if (!$path) {
                return false;
            }

            $authRoutes = [
                'login',
                'register',
                'forgot-password',
                'reset-password',
                'verify-email',
                'confirm-password',
                'logout',
            ];

            foreach ($authRoutes as $route) {
                if (Route::has($route) && str_contains($path, Route::uri($route))) {
                    return true;
                }
            }

            // Also check for named routes via URL generation
            foreach ($authRoutes as $route) {
                if (Route::has($route)) {
                    $routeUrl = route($route, absolute: false);
                    if (str_contains($path, $routeUrl)) {
                        return true;
                    }
                }
            }
        } catch (\Throwable) {
            // If anything fails, default to not an auth route
        }

        return false;
    }
}