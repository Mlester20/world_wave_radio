<?php

namespace Tests\Feature;

use App\Models\Favorite;
use App\Models\User;
use App\Services\RadioBrowserService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class RadioBrowserTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Http::preventStrayRequests();
    }

    private function station(int $i, array $overrides = []): array
    {
        return array_merge([
            'stationuuid' => sprintf('00000000-0000-0000-0000-%012d', $i),
            'name' => "Station {$i}",
            'url' => "https://example.test/{$i}",
            'url_resolved' => "https://example.test/{$i}",
            'countrycode' => 'PH',
            'lastcheckok' => 1,
            'bitrate' => 128,
        ], $overrides);
    }

    private function fakeStations(array $rows): void
    {
        Http::fake(['*/stations/search*' => Http::response($rows)]);
    }

    public function test_search_sends_radio_browser_parameters(): void
    {
        $this->fakeStations([]);

        app(RadioBrowserService::class)->search(['country' => 'ph', 'q' => 'wish', 'bitrate' => 128, 'live' => true]);

        Http::assertSent(fn ($request) => $request['countrycode'] === 'PH'
            && $request['name'] === 'wish'
            && $request['hidebroken'] === 'true'
            && (int) $request['bitrateMin'] === 128
            && (int) $request['limit'] === 200);
    }

    public function test_live_drops_dead_stations_and_live_off_keeps_them(): void
    {
        $this->fakeStations([$this->station(1), $this->station(2, ['lastcheckok' => 0])]);
        $service = app(RadioBrowserService::class);

        $this->assertCount(1, $service->search(['live' => true])['data']);

        $all = $service->search(['live' => false])['data'];
        $this->assertCount(2, $all);
        $this->assertFalse($all[1]['is_online']);
    }

    public function test_pages_are_sliced_locally_with_one_upstream_call(): void
    {
        $this->fakeStations(array_map(fn ($i) => $this->station($i), range(1, 30)));
        $service = app(RadioBrowserService::class);

        $first = $service->paginate(['page' => 1]);
        $third = $service->paginate(['page' => 3]);

        $this->assertSame([30, 3, 12, 6], [$first['total'], $first['last_page'], count($first['data']), count($third['data'])]);
        Http::assertSentCount(1);
    }

    public function test_stale_copy_is_served_when_upstream_fails(): void
    {
        Http::fakeSequence('*/stations/search*')->push([$this->station(1)])->whenEmpty(Http::response('down', 500));
        $service = app(RadioBrowserService::class);

        $service->search([]);
        Cache::forget('rb:search:' . md5(json_encode([
            'q' => '', 'country' => '', 'tag' => '', 'sort' => 'clickcount', 'live' => true, 'bitrate' => 0, 'codec' => '',
        ])));
        $result = $service->search([]);

        $this->assertCount(1, $result['data']);
        $this->assertFalse($result['error']);
    }

    public function test_failure_without_a_stale_copy_reports_an_error(): void
    {
        Http::fake(['*' => Http::response('down', 500)]);

        $result = app(RadioBrowserService::class)->search(['q' => 'nothing']);

        $this->assertSame(['data' => [], 'error' => true], $result);
    }

    public function test_frequency_is_parsed_from_the_name(): void
    {
        $this->fakeStations([$this->station(1, ['name' => ' Wish 107.5 FM '])]);

        $station = app(RadioBrowserService::class)->search([])['data'][0];

        $this->assertSame(['Wish 107.5 FM', '107.5'], [$station['name'], $station['frequency']]);
    }

    public function test_discover_paginates_twelve_per_page(): void
    {
        Http::fake([
            '*/stations/search*' => Http::response(array_map(fn ($i) => $this->station($i), range(1, 25))),
            '*' => Http::response([]),
        ]);

        $this->get('/discover?country=ph&page=3')->assertInertia(fn ($page) => $page
            ->where('filters.country', 'PH')
            ->where('stations.total', 25)
            ->where('stations.last_page', 3)
            ->has('stations.data', 1));
    }

    public function test_invalid_filters_redirect_to_discover(): void
    {
        $this->get('/discover?bitrate=999')->assertRedirect(route('discover'));
    }

    public function test_click_is_forwarded_upstream(): void
    {
        Http::fake(['*/url/*' => Http::response([])]);
        $uuid = '00000000-0000-0000-0000-000000000001';

        $this->post("/radio/click/{$uuid}")->assertNoContent();

        Http::assertSent(fn ($request) => str_ends_with($request->url(), "/url/{$uuid}"));
    }

    public function test_favorites_store_and_destroy_are_idempotent(): void
    {
        $user = User::factory()->create();
        $payload = [
            'stationuuid' => 'abc', 'name' => 'A', 'url' => 'https://example.test/a', 'url_resolved' => null,
            'favicon' => null, 'tags' => null, 'country' => null, 'countrycode' => null, 'language' => null,
            'languagecodes' => null, 'bitrate' => 0, 'codec' => null,
        ];

        $this->actingAs($user)->postJson('/favorites', $payload)->assertOk();
        $this->actingAs($user)->postJson('/favorites', $payload)->assertOk();
        $this->assertSame(1, Favorite::count());

        $this->actingAs($user)->deleteJson('/favorites/abc')->assertOk();
        $this->actingAs($user)->deleteJson('/favorites/abc')->assertOk();
        $this->assertSame(0, Favorite::count());
    }

    public function test_guests_and_unverified_users_cannot_use_favorites(): void
    {
        $this->get('/favorites')->assertRedirect('/login');

        $this->actingAs(User::factory()->unverified()->create())
            ->get('/favorites')
            ->assertRedirect(route('verification.notice'));
    }
}
