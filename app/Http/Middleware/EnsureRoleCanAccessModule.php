<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Blocks a module unless the signed-in user's role is allowed to open it.
 */
class EnsureRoleCanAccessModule
{
    public function handle(Request $request, Closure $next, string $module): Response
    {
        $user = $request->user();

        if (! $user) {
            return redirect()->route('login');
        }

        if (! $user->canAccessModule($module)) {
            abort(403, "Your role ({$user->role->value}) does not have access to this module.");
        }

        return $next($request);
    }
}
