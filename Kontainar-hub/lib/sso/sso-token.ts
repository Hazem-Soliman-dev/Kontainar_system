import { SignJWT, importPKCS8 } from "jose";
import { getPrivateKey } from "../crypto/rsa-keys";

export interface SSOPayload {
  sub: string; // hub_user_id
  store_id?: string; // Sub-store ID if exists
  store_type?: "main" | "sub"; // Store type for routing
  is_main_store_admin?: boolean; // Main store admin flag for suppliers
  role: "trader" | "supplier";
  email: string;
  // Business fields for System sync
  full_name?: string;
  phone?: string;
  business_name?: string;
  business_type?: string;
}

/**
 * Generate SSO JWT token for Main System authentication
 * Token is valid for 5 minutes and signed with RS256
 */
export async function generateSSOToken(payload: SSOPayload): Promise<string> {
  const privateKeyPem = getPrivateKey();
  const privateKey = await importPKCS8(privateKeyPem, "RS256");

  return new SignJWT(payload as any)
    .setProtectedHeader({ alg: "RS256", typ: "JWT" })
    .setIssuedAt()
    .setExpirationTime("5m")
    .sign(privateKey);
}
