<?php

namespace App\Providers;

use Illuminate\Support\Facades\Vite;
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
        $this->guardStaleViteHotFile();
    }

    /**
     * Drop Vite's hot file when the dev server it points to is no longer running,
     * so Blade falls back to the production manifest instead of emitting dead asset URLs.
     */
    protected function guardStaleViteHotFile(): void
    {
        $hotFile = public_path('hot');

        if (! is_file($hotFile)) {
            return;
        }

        $parts = parse_url(trim((string) file_get_contents($hotFile)));
        $host = $parts['host'] ?? null;
        $port = $parts['port'] ?? null;

        $socket = $host && $port
            ? @fsockopen($host, (int) $port, $errno, $errstr, 0.2)
            : false;

        if ($socket) {
            fclose($socket);

            return;
        }

        @unlink($hotFile);
        Vite::useHotFile(public_path('hot.inactive'));
    }
}
