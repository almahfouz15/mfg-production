<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Restricts an area to a set of roles.
 */
class EnsureUserHasRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if (! $user) {
            return redirect()->route('login');
        }

        $allowed = array_values(array_filter(
            $roles,
            fn (string $role) => \App\Enums\UserRole::tryFrom($role) !== null
        ));

        if ($allowed === [] || ! in_array($user->role->value, $allowed, true)) {
            abort(403, 'You are not authorised to perform this action.');
        }

        return $next($request);
    }
}
