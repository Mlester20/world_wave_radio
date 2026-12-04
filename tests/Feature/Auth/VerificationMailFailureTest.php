<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class VerificationMailFailureTest extends TestCase
{
    use RefreshDatabase;

    private array $form = [
        'name' => 'Test User',
        'email' => 'test@example.com',
        'password' => 'password123',
        'password_confirmation' => 'password123',
    ];

    /** Point mail at a closed port so sending throws. */
    private function breakMail(): void
    {
        config([
            'mail.default' => 'smtp',
            'mail.mailers.smtp.host' => '127.0.0.1',
            'mail.mailers.smtp.port' => 1,
        ]);
    }

    public function test_registering_sends_the_verification_email(): void
    {
        Notification::fake();

        $this->post('/register', $this->form)->assertSessionHas('verificationFailed', false);

        Notification::assertSentTo(User::sole(), VerifyEmail::class);
    }

    public function test_registration_survives_a_mail_failure(): void
    {
        $this->breakMail();

        $this->post('/register', $this->form)
            ->assertRedirect()
            ->assertSessionHas('verificationFailed', true);

        $this->assertAuthenticatedAs(User::sole());
    }

    public function test_changing_the_email_sends_a_new_verification_link(): void
    {
        Notification::fake();
        $user = User::factory()->create();

        $this->actingAs($user)->patch('/profile', ['name' => $user->name, 'email' => $user->email]);
        Notification::assertNothingSent();

        $this->actingAs($user)
            ->patch('/profile', ['name' => $user->name, 'email' => 'new@example.com'])
            ->assertSessionHas('verificationFailed', false);

        Notification::assertSentTo($user, VerifyEmail::class);
    }

    public function test_the_new_email_is_kept_when_the_link_cannot_be_sent(): void
    {
        $this->breakMail();
        $user = User::factory()->create();

        $this->actingAs($user)
            ->patch('/profile', ['name' => $user->name, 'email' => 'new@example.com'])
            ->assertRedirect('/profile')
            ->assertSessionHas('verificationFailed', true);

        $this->assertSame('new@example.com', $user->refresh()->email);
    }

    public function test_resend_reports_a_mail_failure(): void
    {
        $this->breakMail();

        $this->actingAs(User::factory()->unverified()->create())
            ->post('/email/verification-notification')
            ->assertRedirect()
            ->assertSessionHasErrors('email');
    }
}
