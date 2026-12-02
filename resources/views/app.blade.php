<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" class="dark">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        <title inertia>{{ config('app.name', 'WorldWave Radio') }}</title>

        <!-- Fonts -->
        <link rel="preconnect" href="https://fonts.bunny.net">
        <link href="https://fonts.bunny.net/css?family=inter:400,500,600&display=swap" rel="stylesheet" />

        <!-- Early theme script: prevent flash of light theme on first paint -->
        <script>
            (function () {
                try {
                    var theme = localStorage.getItem('ww:theme');
                    if (theme === 'light') {
                        document.documentElement.classList.remove('dark');
                    } else {
                        // Default to dark
                        document.documentElement.classList.add('dark');
                    }
                } catch (e) {
                    // localStorage unavailable (e.g., private browsing) — default to dark
                    document.documentElement.classList.add('dark');
                }
            })();
        </script>

        <!-- Scripts -->
        @routes
        @viteReactRefresh
        @vite(['resources/js/app.jsx', "resources/js/Pages/{$page['component']}.jsx"])
        @inertiaHead
    </head>
    <body class="font-sans antialiased">
        @inertia
    </body>
</html>