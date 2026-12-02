<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Favorite extends Model
{
    use HasFactory;

    protected $table = 'favorites';

    protected $fillable = [
        'user_id',
        'station_uuid',
        'name',
        'url',
        'url_resolved',
        'favicon',
        'tags',
        'country',
        'country_code',
        'language',
        'language_codes',
        'bitrate',
        'codec',
        'click_count',
        'is_hls',
        'stream_url',
    ];

    protected $casts = [
        'bitrate' => 'integer',
        'click_count' => 'integer',
        'is_hls' => 'boolean',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}