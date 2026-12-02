<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Favorite;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;

class FavoriteController extends Controller
{
    /**
     * Display the user's favorites.
     */
    public function index(Request $request)
    {
        $user = Auth::user();

        if (!$user->email_verified_at) {
            return Inertia::render('Favorites', [
                'favorites' => [],
                'requiresVerification' => true,
            ]);
        }

        $favorites = Favorite::where('user_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($favorite) {
                return [
                    'stationuuid' => $favorite->station_uuid,
                    'name' => $favorite->name,
                    'url' => $favorite->url,
                    'url_resolved' => $favorite->url_resolved,
                    'favicon' => $favorite->favicon,
                    'tags' => $favorite->tags,
                    'country' => $favorite->country,
                    'countrycode' => $favorite->country_code,
                    'language' => $favorite->language,
                    'languagecodes' => $favorite->language_codes,
                    'bitrate' => $favorite->bitrate,
                    'codec' => $favorite->codec,
                    'clickcount' => $favorite->click_count,
                    'is_hls' => $favorite->is_hls,
                    'stream_url' => $favorite->stream_url,
                    'created_at' => $favorite->created_at->toISOString(),
                ];
            });

        return Inertia::render('Favorites', [
            'favorites' => $favorites,
            'requiresVerification' => false,
        ]);
    }

    /**
     * Add a station to favorites.
     */
    public function store(Request $request)
    {
        $user = Auth::user();

        if (!$user->email_verified_at) {
            return response()->json([
                'message' => 'Please verify your email to save favorites.',
            ], 403);
        }

        $validated = $request->validate([
            'stationuuid' => 'required|string',
            'name' => 'required|string|max:255',
            'url' => 'required|string',
            'url_resolved' => 'nullable|string',
            'favicon' => 'nullable|string',
            'tags' => 'nullable|string',
            'country' => 'nullable|string',
            'countrycode' => 'nullable|string|size:2',
            'language' => 'nullable|string',
            'languagecodes' => 'nullable|string',
            'bitrate' => 'nullable|integer|min:0',
            'codec' => 'nullable|string',
            'clickcount' => 'nullable|integer|min:0',
            'is_hls' => 'nullable|boolean',
            'stream_url' => 'nullable|string',
        ]);

        $favorite = Favorite::updateOrCreate(
            [
                'user_id' => $user->id,
                'station_uuid' => $validated['stationuuid'],
            ],
            [
                'name' => $validated['name'],
                'url' => $validated['url'],
                'url_resolved' => $validated['url_resolved'] ?? $validated['url'],
                'favicon' => $validated['favicon'],
                'tags' => $validated['tags'],
                'country' => $validated['country'],
                'country_code' => strtoupper($validated['countrycode'] ?? ''),
                'language' => $validated['language'],
                'language_codes' => $validated['languagecodes'],
                'bitrate' => $validated['bitrate'] ?? 0,
                'codec' => $validated['codec'],
                'click_count' => $validated['clickcount'] ?? 0,
                'is_hls' => $validated['is_hls'] ?? false,
                'stream_url' => $validated['stream_url'] ?? $validated['url_resolved'] ?? $validated['url'],
            ]
        );

        return response()->json([
            'message' => 'Added to favorites',
            'favorite' => $favorite,
        ]);
    }

    /**
     * Remove a station from favorites.
     */
    public function destroy(Request $request, string $stationUuid)
    {
        $user = Auth::user();

        Favorite::where('user_id', $user->id)
            ->where('station_uuid', $stationUuid)
            ->delete();

        return response()->json([
            'message' => 'Removed from favorites',
        ]);
    }
}