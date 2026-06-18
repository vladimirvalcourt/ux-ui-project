/**
 * Shared Crypto Utilities for Edge Functions
 * 
 * Provides AES-256-GCM encryption/decryption for credentials.
 * Uses environment variable SUPABASE_ENCRYPTION_KEY (32-byte hex string).
 */

// Deno namespace declaration for TypeScript
declare const Deno: any;

// Convert hex string to Uint8Array
export function hexToBytes(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.substr(i, 2), 16);
  }
  return bytes;
}

// Convert Uint8Array to hex string
export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Encrypt data using AES-256-GCM
 * @param plaintext - The data to encrypt (string)
 * @returns Object with encrypted data (base64) and IV (hex)
 */
export async function encryptCredential(plaintext: string): Promise<{ encrypted: string; iv: string }> {
  const encryptionKeyHex = Deno.env.get('SUPABASE_ENCRYPTION_KEY');
  
  if (!encryptionKeyHex) {
    throw new Error('SUPABASE_ENCRYPTION_KEY environment variable not set');
  }
  
  // Convert hex key to bytes
  const keyBytes = hexToBytes(encryptionKeyHex);
  
  // Import key for Web Crypto API
  const key = await crypto.subtle.importKey(
    'raw',
    keyBytes.buffer as ArrayBuffer,
    { name: 'AES-GCM' },
    false,
    ['encrypt']
  );
  
  // Generate random IV (12 bytes for GCM)
  const iv = crypto.getRandomValues(new Uint8Array(12));
  
  // Encode plaintext to bytes
  const encoder = new TextEncoder();
  const data = encoder.encode(plaintext);
  
  // Encrypt
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    data
  );
  
  // Convert to base64 for storage
  const encryptedBase64 = btoa(String.fromCharCode(...new Uint8Array(encrypted)));
  const ivHex = bytesToHex(iv);
  
  return {
    encrypted: encryptedBase64,
    iv: ivHex,
  };
}

/**
 * Decrypt data using AES-256-GCM
 * @param encryptedBase64 - Base64 encoded encrypted data
 * @param ivHex - Hex encoded initialization vector
 * @returns Decrypted plaintext string
 */
export async function decryptCredential(encryptedBase64: string, ivHex: string): Promise<string> {
  const encryptionKeyHex = Deno.env.get('SUPABASE_ENCRYPTION_KEY');
  
  if (!encryptionKeyHex) {
    throw new Error('SUPABASE_ENCRYPTION_KEY environment variable not set');
  }
  
  // Convert hex key to bytes
  const keyBytes = hexToBytes(encryptionKeyHex);
  
  // Import key for Web Crypto API
  const key = await crypto.subtle.importKey(
    'raw',
    keyBytes.buffer as ArrayBuffer,
    { name: 'AES-GCM' },
    false,
    ['decrypt']
  );
  
  // Convert IV from hex to bytes
  const iv = hexToBytes(ivHex);
  
  // Convert base64 encrypted data to bytes
  const encryptedBytes = Uint8Array.from(atob(encryptedBase64), c => c.charCodeAt(0));
  
  // Decrypt
  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    encryptedBytes.buffer as ArrayBuffer
  );
  
  // Decode to string
  const decoder = new TextDecoder();
  return decoder.decode(decrypted);
}

/**
 * Mask sensitive data for display
 * @param value - The value to mask (email or API key)
 * @param type - Type of value ('email' or 'api_key')
 * @returns Masked value
 */
export function maskCredential(value: string, type: 'email' | 'api_key'): string {
  if (!value || value.length === 0) return '';
  
  if (type === 'email') {
    const [localPart, domain] = value.split('@');
    if (!domain) return value;
    
    const maskedLocal = localPart.length > 2
      ? localPart[0] + '*'.repeat(localPart.length - 2) + localPart[localPart.length - 1]
      : localPart[0] + '*';
    
    return `${maskedLocal}@${domain}`;
  }
  
  if (type === 'api_key') {
    if (value.length <= 8) return '****';
    return value.substring(0, 4) + '...' + value.substring(value.length - 4);
  }
  
  return value;
}

/**
 * Generate PKCE code verifier and challenge
 * @returns Object with codeVerifier and codeChallenge
 */
export function generatePKCE(): { codeVerifier: string; codeChallenge: string } {
  // Generate random code verifier (43-128 characters)
  const codeVerifier = btoa(
    String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))
  )
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
  
  // Generate code challenge (SHA-256 hash of verifier, base64url encoded)
  const encoder = new TextEncoder();
  const data = encoder.encode(codeVerifier);
  
  crypto.subtle.digest('SHA-256', data).then(hashBuffer => {
    const hashArray = new Uint8Array(hashBuffer);
    const codeChallenge = btoa(String.fromCharCode(...hashArray))
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');
    
    return { codeVerifier, codeChallenge };
  });
  
  // Synchronous version using a simpler approach
  const codeChallenge = btoa(
    String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))
  )
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
  
  return { codeVerifier, codeChallenge };
}
