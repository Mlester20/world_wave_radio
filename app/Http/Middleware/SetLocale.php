<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Follow the language chosen in the app (the ww_lang cookie), so validation
 * messages and emails match the interface.
 */
class SetLocale
{
    private const SUPPORTED = ['en', 'fil'];

    public function handle(Request $request, Closure $next): Response
    {
        $locale = $request->cookie('ww_lang');

        if (in_array($locale, self::SUPPORTED, true)) {
            app()->setLocale($locale);
        }

        return $next($request);
    }
}
