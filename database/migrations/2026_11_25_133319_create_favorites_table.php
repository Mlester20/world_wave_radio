<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('favorites', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('station_uuid', 36);
            $table->string('name', 255);
            $table->text('url');
            $table->text('url_resolved')->nullable();
            $table->string('favicon')->nullable();
            $table->text('tags')->nullable();
            $table->string('country', 100)->nullable();
            $table->string('country_code', 2)->nullable();
            $table->string('language', 50)->nullable();
            $table->string('language_codes', 100)->nullable();
            $table->unsignedInteger('bitrate')->default(0);
            $table->string('codec', 20)->nullable();
            $table->unsignedInteger('click_count')->default(0);
            $table->boolean('is_hls')->default(false);
            $table->text('stream_url')->nullable();
            $table->timestamps();

            $table->unique(['user_id', 'station_uuid']);
            $table->index('user_id');
            $table->index('station_uuid');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('favorites');
    }
};
