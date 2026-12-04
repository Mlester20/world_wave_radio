<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LocaleTest extends TestCase
{
    use RefreshDatabase;

    public function test_validation_messages_follow_the_language_cookie(): void
    {
        $this->withUnencryptedCookie('ww_lang', 'fil')
            ->post('/login', ['email' => '', 'password' => ''])
            ->assertSessionHasErrors(['email' => 'Kailangan ang email.']);
    }

    public function test_an_unknown_language_falls_back_to_english(): void
    {
        $this->withUnencryptedCookie('ww_lang', '../xx')
            ->post('/login', ['email' => '', 'password' => ''])
            ->assertSessionHasErrors(['email' => 'The email field is required.']);
    }
}
