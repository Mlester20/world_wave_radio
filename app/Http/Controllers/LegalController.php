<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Inertia\Inertia;

class LegalController extends Controller
{
    /**
     * Display the Terms of Service page.
     */
    public function terms()
    {
        return Inertia::render('Legal/Terms');
    }

    /**
     * Display the Privacy Policy page.
     */
    public function privacy()
    {
        return Inertia::render('Legal/Privacy');
    }
}