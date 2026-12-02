<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;

class RecentlyPlayedController extends Controller
{
    /**
     * Display the user's recently played stations.
     * This data is stored client-side in localStorage, so this endpoint
     * mainly serves the page structure. The actual data comes from the frontend.
     */
    public function index(Request $request)
    {
        return Inertia::render('RecentlyPlayed', [
            // Recently played is managed client-side via localStorage
            // This page just provides the layout structure
        ]);
    }
}