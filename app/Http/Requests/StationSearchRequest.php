<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StationSearchRequest extends FormRequest
{
    /** Bad query strings fall back to the unfiltered Discover page. */
    protected $redirectRoute = 'discover';

    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $clean = [];
        foreach (['q', 'tag'] as $key) {
            if (is_string($this->input($key))) {
                $clean[$key] = trim($this->input($key));
            }
        }
        foreach (['country', 'codec'] as $key) {
            if (is_string($this->input($key))) {
                $clean[$key] = strtoupper($this->input($key));
            }
        }
        if ($this->filled('live')) {
            $clean['live'] = filter_var($this->input('live'), FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
        }

        $this->merge($clean);
    }

    public function rules(): array
    {
        return [
            'q' => ['nullable', 'string', 'max:100'],
            'country' => ['nullable', 'regex:/^[A-Z]{2}$/'],
            'tag' => ['nullable', 'string', 'max:50'],
            'sort' => ['nullable', Rule::in(['clickcount', 'votes', 'name'])],
            'page' => ['nullable', 'integer', 'min:1'],
            'live' => ['nullable', 'boolean'],
            'bitrate' => ['nullable', Rule::in(['64', '128', '192'])],
            'codec' => ['nullable', Rule::in(['MP3', 'AAC', 'OGG', 'HLS'])],
            'view' => ['nullable', Rule::in(['grid', 'list'])],
        ];
    }

    /** Every filter with its default, in the shape the page expects. */
    public function filters(): array
    {
        $input = $this->validated();

        return [
            'q' => $input['q'] ?? '',
            'country' => $input['country'] ?? null,
            'tag' => $input['tag'] ?? null,
            'sort' => $input['sort'] ?? 'clickcount',
            'page' => (int) ($input['page'] ?? 1),
            'live' => (bool) ($input['live'] ?? true),
            'bitrate' => isset($input['bitrate']) ? (int) $input['bitrate'] : null,
            'codec' => $input['codec'] ?? null,
            'view' => $input['view'] ?? 'grid',
        ];
    }
}
