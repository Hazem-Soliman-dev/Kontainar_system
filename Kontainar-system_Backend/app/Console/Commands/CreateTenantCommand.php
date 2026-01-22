<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\SubStore;
use Illuminate\Support\Str;

class CreateTenantCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'tenant:create {code} {--name=} {--domain=}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Create a sub-store tenant and generate API tokens';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $code = $this->argument('code');
        $name = $this->option('name') ?? Str::title($code);
        $domain = $this->option('domain') ?? "{$code}.example.com";

        $subStore = SubStore::where('code', $code)->first();

        if ($subStore) {
            $this->info("Tenant {$code} already exists. Updating credentials...");
        } else {
            $subStore = new SubStore();
            $subStore->code = $code;
            $subStore->name = $name;
            $subStore->status = 'active';
            $this->info("Creating new tenant: {$code}");
        }

        $subStore->domain = $domain;
        $subStore->api_token = Str::random(64);
        $subStore->webhook_secret = Str::random(32);
        // Default DB creds for local dev (can be updated later)
        $subStore->db_name = "{$code}_store_db";
        $subStore->db_host = '127.0.0.1';
        $subStore->db_username = 'root';
        $subStore->db_password = ''; // Laravel will encrypt this due to model cast
        
        $subStore->save();

        $this->table(
            ['Field', 'Value'],
            [
                ['Tenant ID', $subStore->code],
                ['Domain', $subStore->domain],
                ['API Token', $subStore->api_token],
                ['Webhook Secret', $subStore->webhook_secret],
            ]
        );

        $this->info("\nAdd these to your hadoola-store/.env.local:");
        $this->line("ERP_TENANT_ID={$subStore->code}");
        $this->line("ERP_API_TOKEN={$subStore->api_token}");
        $this->line("WEBHOOK_SECRET={$subStore->webhook_secret}");
    }
}
