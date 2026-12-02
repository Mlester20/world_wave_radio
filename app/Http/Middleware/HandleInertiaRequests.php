<?php

namespace App\Http\Middleware;

use App\Models\Favorite;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'auth' => [
                'user' => $request->user() ? [
                    'id' => $request->user()->id,
                    'name' => $request->user()->name,
                    'email' => $request->user()->email,
                    'email_verified' => ! is_null($request->user()->email_verified_at),
                ] : null,
            ],
            // Flashed by the /login and /register redirects; the auth modal
            // opens automatically on the Discover page when set.
            'authModal' => $request->session()->get('authModal'),
            'verificationFailed' => (bool) $request->session()->get('verificationFailed'),
            'genrePills' => config('radio.genre_pills', ['opm', 'pop', 'news', 'jazz', 'lo-fi', 'rock', 'chill']),
        ] + $this->favoritesProps($request);
    }

    /**
     * Share the user's favorites with every Inertia page so heart icons
     * reflect saved stations across the whole app.
     *
     * @return array<string, mixed>
     */
    protected function favoritesProps(Request $request): array
    {
        $user = $request->user();

        if (! $user || is_null($user->email_verified_at)) {
            return ['favorites' => null];
        }

        return [
            'favorites' => Favorite::query()
                ->where('user_id', $user->id)
                ->orderBy('created_at', 'desc')
                ->get()
                ->map(fn (Favorite $favorite) => [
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
                ])
                ->values()
                ->all(),
        ];
    }
}