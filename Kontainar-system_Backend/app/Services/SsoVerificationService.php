<?php

namespace App\Services;

use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use Exception;

/**
 * SSO Verification Service
 * 
 * Verifies JWT tokens issued by the Hub system.
 * Tokens are signed with RS256 algorithm.
 */
class SsoVerificationService
{
    private string $publicKey;
    private int $leeway;

    public function __construct()
    {
        $key = config('sso.public_key');
        
        if (empty($key)) {
            throw new Exception('HUB_SSO_PUBLIC_KEY not configured in environment');
        }
        
        // Handle escaped newlines in environment variable
        $this->publicKey = str_replace('\\n', "\n", $key);
        $this->leeway = config('sso.token_leeway', 60);
    }

    /**
     * Verify and decode a Hub SSO JWT token
     *
     * @param string $token The JWT token from Hub
     * @return object Decoded payload with sub, email, role
     * @throws Exception If token is invalid or expired
     */
    public function verifyToken(string $token): object
    {
        try {
            // Set leeway for clock skew
            JWT::$leeway = $this->leeway;
            
            $decoded = JWT::decode($token, new Key($this->publicKey, 'RS256'));
            
            // Validate required fields
            if (!isset($decoded->sub) || !isset($decoded->email) || !isset($decoded->role)) {
                throw new Exception('Invalid token payload: missing required fields');
            }
            
            // Validate role
            if (!in_array($decoded->role, ['trader', 'supplier'])) {
                throw new Exception('Invalid token payload: invalid role');
            }
            
            return $decoded;
            
        } catch (\Firebase\JWT\ExpiredException $e) {
            throw new Exception('SSO token has expired');
        } catch (\Firebase\JWT\SignatureInvalidException $e) {
            throw new Exception('Invalid SSO token signature');
        } catch (\Firebase\JWT\BeforeValidException $e) {
            throw new Exception('SSO token not yet valid');
        } catch (Exception $e) {
            throw new Exception('SSO token verification failed: ' . $e->getMessage());
        }
    }
}
