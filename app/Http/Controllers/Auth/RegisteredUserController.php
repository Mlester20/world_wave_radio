<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Helpers\SafeRedirect;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class RegisteredUserController extends Controller
{
    /**
     * Registration is modal-only: send the guest to the Discover shell and
     * open the register modal there (via the flashed authModal prop).
     */
    public function create(): RedirectResponse
    {
        return redirect('/')->with('authModal', 'register');
    }

    /**
     * Handle an incoming registration request.
     *
     * @throws ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|lowercase|email|max:255|unique:'.User::class,
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
        ]);

        Auth::login($user);

        // The account already exists, so a mail failure must not turn into an
        // error page. The verify popup tells the user and offers a resend.
        $mailFailed = false;

        try {
            event(new Registered($user));
        } catch (\Throwable $e) {
            report($e);
            $mailFailed = true;
        }

        return redirect(SafeRedirect::afterAuth($request))
            ->with('verificationFailed', $mailFailed);
    }
}
