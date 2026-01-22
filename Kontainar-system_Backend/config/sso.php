<?php

return [

    /*
    |--------------------------------------------------------------------------
    | SSO Configuration
    |--------------------------------------------------------------------------
    |
    | Configuration for Hub SSO (Single Sign-On) integration.
    | The Hub generates RS256 JWT tokens that the System verifies.
    |
    */

    // Hub SSO Public Key (RS256) for verifying JWT tokens
    // This should match the private key used by the Hub to sign tokens
    'public_key' => env('HUB_SSO_PUBLIC_KEY'),

    // Hub API URL for subscription validation
    'hub_url' => env('HUB_URL', 'http://localhost:3000'),

    // Hub API key for server-to-server calls
    'hub_api_key' => env('HUB_API_KEY'),

    // JWT token expiration tolerance (in seconds)
    'token_leeway' => env('SSO_TOKEN_LEEWAY', 60),

];
