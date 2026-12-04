<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * The only place that talks to the Radio Browser API (docs/project.md §7).
 * Fetch once per filter combination, then paginate locally.
 */
class RadioBrowserService
{
    private const SEARCH_TTL = 900;          // 15 minutes
    private const LIST_TTL = 21600;          // 6 hours
    private const STALE_SEARCH_DAYS = 7;     // searches are unbounded, so their fallback expires
    private const DOWN_SECONDS = 30;         // pause upstream calls after every host failed

    /**
     * Full normalized list for a filter combination (up to fetch_limit stations).
     *
     * @return array{data: array<int, array<string, mixed>>, error: bool}
     */
    public function search(array $filters): array
    {
        $filters = $this->searchFilters($filters);

        $result = $this->remember(
            'rb:search:' . md5(json_encode($filters)),
            self::SEARCH_TTL,
            function () use ($filters) {
                $rows = $this->get('/stations/search', $this->searchQuery($filters));

                return $rows === null ? null : $this->normalizeList($rows, $filters);
            },
            now()->addDays(self::STALE_SEARCH_DAYS),
        );

        return ['data' => $result['value'] ?? [], 'error' => $result['error']];
    }

    /**
     * One page of search results. Changing the page costs no upstream call.
     */
    public function paginate(array $filters): array
    {
        $result = $this->search($filters);
        $size = (int) config('radio.page_size', 12);
        $total = count($result['data']);
        $lastPage = max(1, (int) ceil($total / $size));
        $page = min(max(1, (int) ($filters['page'] ?? 1)), $lastPage);

        return [
            'data' => array_slice($result['data'], ($page - 1) * $size, $size),
            'current_page' => $page,
            'last_page' => $lastPage,
            'per_page' => $size,
            'total' => $total,
            'capped' => $total >= (int) config('radio.fetch_limit', 200),
            'error' => $result['error'],
        ];
    }

    /** @return array<int, array{code: string, name: string, stationcount: int}> */
    public function countries(): array
    {
        return $this->remember('rb:countries', self::LIST_TTL, function () {
            $rows = $this->get('/countries', ['hidebroken' => 'true', 'order' => 'stationcount', 'reverse' => 'true']);
            if ($rows === null) {
                return null;
            }

            $countries = [];
            foreach ($rows as $row) {
                $code = strtoupper($row['iso_3166_1'] ?? '');
                if (strlen($code) !== 2) {
                    continue;
                }
                $countries[$code] ??= ['code' => $code, 'name' => $row['name'] ?? $code, 'stationcount' => 0];
                $countries[$code]['stationcount'] += (int) ($row['stationcount'] ?? 0);
            }

            return array_values($countries);
        })['value'] ?? [];
    }

    /** @return array<int, array{name: string, stationcount: int}> */
    public function tags(): array
    {
        return $this->remember('rb:tags', self::LIST_TTL, function () {
            $rows = $this->get('/tags', ['hidebroken' => 'true', 'order' => 'stationcount', 'reverse' => 'true', 'limit' => 40]);

            return $rows === null ? null : array_map(
                fn (array $row) => ['name' => $row['name'] ?? '', 'stationcount' => (int) ($row['stationcount'] ?? 0)],
                array_slice($rows, 0, 40),
            );
        })['value'] ?? [];
    }

    /** @return array{stations: int, countries: int} */
    public function stats(): array
    {
        $stations = $this->remember('rb:stats', self::LIST_TTL, function () {
            $stats = $this->get('/stats', []);

            return $stats === null ? null : max(0, (int) ($stats['stations'] ?? 0) - (int) ($stats['stations_broken'] ?? 0));
        })['value'] ?? 0;

        return ['stations' => $stations, 'countries' => count($this->countries())];
    }

    /** Count a play upstream. Fire and forget: failures are ignored. */
    public function registerClick(string $uuid): void
    {
        try {
            Http::withUserAgent($this->userAgent())->timeout(3)->get($this->hosts()[0] . "/url/{$uuid}");
        } catch (\Throwable $e) {
            Log::info('Radio Browser click not counted', ['uuid' => $uuid, 'message' => $e->getMessage()]);
        }
    }

    /**
     * GET with mirror fallback. Returns null when every host failed.
     */
    private function get(string $path, array $query): ?array
    {
        if (Cache::get('rb:down')) {
            return null;
        }

        foreach ($this->hosts() as $host) {
            try {
                $response = Http::withUserAgent($this->userAgent())
                    ->acceptJson()
                    ->timeout((int) config('services.radio_browser.timeout', 8))
                    ->retry(2, 200, throw: false)
                    ->get($host . $path, $query);

                if ($response->successful() && is_array($response->json())) {
                    return $response->json();
                }

                Log::warning('Radio Browser request failed', ['url' => $host . $path, 'status' => $response->status()]);
            } catch (\Throwable $e) {
                Log::warning('Radio Browser request failed', ['url' => $host . $path, 'message' => $e->getMessage()]);
            }
        }

        Cache::put('rb:down', true, self::DOWN_SECONDS);

        return null;
    }

    /**
     * Cache successful results only, and keep a stale copy for outages.
     *
     * @return array{value: mixed, error: bool} error is true when there is nothing to show
     */
    private function remember(string $key, int $ttl, \Closure $fetch, ?\DateTimeInterface $staleUntil = null): array
    {
        $cached = Cache::get($key);
        if ($cached !== null) {
            return ['value' => $cached, 'error' => false];
        }

        $fresh = $fetch();
        if ($fresh !== null) {
            Cache::put($key, $fresh, $ttl);
            $staleUntil
                ? Cache::put("{$key}:stale", $fresh, $staleUntil)
                : Cache::forever("{$key}:stale", $fresh);

            return ['value' => $fresh, 'error' => false];
        }

        $stale = Cache::get("{$key}:stale");

        return ['value' => $stale, 'error' => $stale === null];
    }

    /** Filters that change the upstream result (page and view do not). */
    private function searchFilters(array $filters): array
    {
        return [
            'q' => trim((string) ($filters['q'] ?? '')),
            'country' => strtoupper((string) ($filters['country'] ?? '')),
            'tag' => trim((string) ($filters['tag'] ?? '')),
            'sort' => $filters['sort'] ?? 'clickcount',
            'live' => (bool) ($filters['live'] ?? true),
            'bitrate' => (int) ($filters['bitrate'] ?? 0),
            'codec' => strtoupper((string) ($filters['codec'] ?? '')),
        ];
    }

    private function searchQuery(array $filters): array
    {
        $query = [
            'countrycode' => $filters['country'],
            'name' => $filters['q'],
            'tag' => $filters['tag'],
            'bitrateMin' => $filters['bitrate'] ?: '',
            // HLS is a stream type, not a codec upstream; it is filtered locally
            'codec' => $filters['codec'] === 'HLS' ? '' : $filters['codec'],
            'hidebroken' => $filters['live'] ? 'true' : '',
            'order' => $filters['sort'],
            'reverse' => $filters['sort'] === 'name' ? 'false' : 'true',
            'limit' => (int) config('radio.fetch_limit', 200),
        ];

        return array_filter($query, fn ($value) => $value !== '');
    }

    private function normalizeList(array $rows, array $filters): array
    {
        $stations = [];
        foreach ($rows as $row) {
            $station = $this->normalize($row);

            if ($filters['live'] && ! $station['is_online']) {
                continue;
            }
            if ($filters['codec'] === 'HLS' && ! $station['is_hls']) {
                continue;
            }
            if ($station['stationuuid'] !== '' && $station['stream_url'] !== '') {
                $stations[$station['stationuuid']] = $station;
            }
        }

        return array_values($stations);
    }

    /**
     * The app's station shape. tags and language stay comma separated, the format
     * the favorites table and the browser's history already use.
     */
    private function normalize(array $row): array
    {
        $name = trim($row['name'] ?? '') ?: 'Unknown Station';
        $stream = ($row['url_resolved'] ?? '') ?: ($row['url'] ?? '');

        return [
            'stationuuid' => $row['stationuuid'] ?? '',
            'name' => $name,
            'url' => $row['url'] ?? $stream,
            'url_resolved' => $stream,
            'stream_url' => $stream,
            'favicon' => ($row['favicon'] ?? '') ?: null,
            // Community-supplied, so only web addresses are passed on
            'homepage' => preg_match('#^https?://#i', $row['homepage'] ?? '') ? $row['homepage'] : null,
            'frequency' => preg_match('/\b\d{2,3}(\.\d)?\b/', $name, $match) ? $match[0] : null,
            'tags' => $row['tags'] ?? '',
            'country' => $row['country'] ?? '',
            'countrycode' => $row['countrycode'] ?? '',
            'language' => $row['language'] ?? '',
            'languagecodes' => $row['languagecodes'] ?? '',
            'codec' => $row['codec'] ?? '',
            'bitrate' => (int) ($row['bitrate'] ?? 0),
            'clickcount' => (int) ($row['clickcount'] ?? 0),
            'votes' => (int) ($row['votes'] ?? 0),
            'lastcheckok' => (int) ($row['lastcheckok'] ?? 0),
            'is_online' => (int) ($row['lastcheckok'] ?? 0) === 1,
            'is_secure' => str_starts_with(strtolower($stream), 'https://'),
            'is_hls' => ! empty($row['hls']) || str_contains(strtolower($stream), '.m3u8'),
        ];
    }

    /** @return array<int, string> */
    private function hosts(): array
    {
        $primary = config('services.radio_browser.base_url') ?: 'https://de1.api.radio-browser.info/json';

        return array_values(array_unique([$primary, ...config('services.radio_browser.mirrors', [])]));
    }

    private function userAgent(): string
    {
        return config('services.radio_browser.user_agent') ?: 'WorldWaveRadio/1.0';
    }
}
