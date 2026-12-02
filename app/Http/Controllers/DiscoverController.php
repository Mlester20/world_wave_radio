<?php

namespace App\Http\Controllers;

use App\Http\Requests\StationSearchRequest;
use App\Services\RadioBrowserService;
use Inertia\Inertia;

class DiscoverController extends Controller
{
    public function __construct(private RadioBrowserService $radioBrowser)
    {
    }

    /**
     * Display the discover page.
     */
    public function index(StationSearchRequest $request)
    {
        $filters = $request->filters();
        $stations = $this->radioBrowser->paginate($filters);
        $filters['page'] = $stations['current_page'];

        // Closures: page changes ask only for stations and filters
        return Inertia::render('Discover', [
            'stations' => $stations,
            'filters' => $filters,
            'countries' => fn () => $this->countries($filters),
            'tags' => fn () => $this->radioBrowser->tags(),
            'stats' => fn () => $this->radioBrowser->stats(),
            'upstream_error' => $stations['error'],
        ]);
    }

    /** Pinned countries lead the list while no search is active. */
    private function countries(array $filters): array
    {
        $countries = $this->radioBrowser->countries();
        if ($filters['q'] !== '') {
            return $countries;
        }

        $pinned = config('radio.pinned_countries', []);
        usort($countries, function (array $a, array $b) use ($pinned) {
            $rank = fn (array $country) => ($index = array_search($country['code'], $pinned, true)) === false ? count($pinned) : $index;

            return [$rank($a), -$a['stationcount']] <=> [$rank($b), -$b['stationcount']];
        });

        return $countries;
    }
}
