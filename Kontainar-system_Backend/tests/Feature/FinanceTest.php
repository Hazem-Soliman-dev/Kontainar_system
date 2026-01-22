<?php

namespace Tests\Feature;

use App\Models\Account;
use App\Models\AccountType;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FinanceTest extends TestCase
{
    use RefreshDatabase;

    protected $user;

    protected function setUp(): void
    {
        parent::setUp();
        // Create a user for auth with admin role
        $this->user = User::factory()->create(['role' => 'admin']);
    }

    public function test_can_create_account()
    {
        $response = $this->actingAs($this->user)
            ->postJson('/api/v1/system/finance/accounts', [
                'code' => 'TEST-101',
                'name' => 'Test Account',
                'account_type_id' => 1, // Asset
                'status' => 'active'
            ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.code', 'TEST-101');

        $this->assertDatabaseHas('accounts', ['code' => 'TEST-101']);
    }

    public function test_can_fetch_account_tree()
    {
        // Create parent
        $parent = Account::create([
            'code' => 'TEST-P',
            'name' => 'Parent',
            'account_type_id' => 1
        ]);

        // Create child
        Account::create([
            'code' => 'TEST-C',
            'name' => 'Child',
            'account_type_id' => 1,
            'parent_id' => $parent->id
        ]);

        $response = $this->actingAs($this->user)
            ->getJson('/api/v1/system/finance/accounts/tree');

        $response->assertStatus(200);

        // Assert structure contains parent and child
        // Note: Logic implies finding 'TEST-P' in the response and checking its children
        $tree = $response->json('data');
        $parentNode = collect($tree)->firstWhere('code', 'TEST-P');

        $this->assertNotNull($parentNode);
        $this->assertNotEmpty($parentNode['children']);
        $this->assertEquals('TEST-C', $parentNode['children'][0]['code']);
    }

    public function test_can_create_balanced_journal_and_update_balances()
    {
        $asset = Account::create([
            'code' => 'TEST-ASSET',
            'name' => 'Test Asset',
            'account_type_id' => 1, // Asset
            'balance' => 0
        ]);

        $revenue = Account::create([
            'code' => 'TEST-REV',
            'name' => 'Test Revenue',
            'account_type_id' => 4, // Revenue
            'balance' => 0
        ]);

        $payload = [
            'date' => now()->toDateString(),
            'description' => 'Test Transaction',
            'entries' => [
                [
                    'account_id' => $asset->id,
                    'debit' => 100,
                    'credit' => 0
                ],
                [
                    'account_id' => $revenue->id,
                    'debit' => 0,
                    'credit' => 100
                ]
            ]
        ];

        $response = $this->actingAs($this->user)
            ->postJson('/api/v1/system/finance/journals', $payload);

        $response->assertStatus(201);

        // Verify balances
        $asset->refresh();
        $revenue->refresh();

        // Asset: Dr - Cr = 100 - 0 = +100
        $this->assertEquals(100, $asset->balance);

        // Revenue: Cr - Dr = 100 - 0 = +100
        $this->assertEquals(100, $revenue->balance);
    }

    public function test_cannot_create_unbalanced_journal()
    {
        $asset = Account::create([
            'code' => 'TEST-ASSET-2',
            'name' => 'Test Asset 2',
            'account_type_id' => 1
        ]);

        $payload = [
            'date' => now()->toDateString(),
            'description' => 'Unbalanced',
            'entries' => [
                [
                    'account_id' => $asset->id,
                    'debit' => 100,
                    'credit' => 0
                ],
                [
                    'account_id' => $asset->id, // Same account or another doesn't matter, totals matter
                    'debit' => 0,
                    'credit' => 50 // Diff 50
                ]
            ]
        ];

        $response = $this->actingAs($this->user)
            ->postJson('/api/v1/system/finance/journals', $payload);

        $response->assertStatus(422)
            ->assertJsonPath('success', false);
    }
}
