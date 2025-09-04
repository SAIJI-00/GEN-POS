<?php

namespace App\Http\Middleware;

use App\Enums\Role;
use Closure;
use Illuminate\Http\Request;

class RoleMiddleware
{
    public function handle(Request $request, Closure $next, ...$roles)
    {
        $userRole = $request->user()->role;

        // If it's already an enum, use it directly
        if ($userRole instanceof Role) {
            $roleEnum = $userRole;
        } else {
            // Otherwise, convert string → enum
            $roleEnum = Role::tryFrom($userRole);
        }

        if (! $roleEnum || ! in_array($roleEnum->value, $roles, true)) {
            abort(403, 'Unauthorized');
        }

        return $next($request);
    }
}
