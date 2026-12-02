<?php

namespace App\Http\Controllers;

use App\Services\RadioBrowserService;

class StationClickController extends Controller
{
    public function __invoke(RadioBrowserService $radioBrowser, string $stationUuid)
    {
        $radioBrowser->registerClick($stationUuid);

        return response()->noContent();
    }
}
