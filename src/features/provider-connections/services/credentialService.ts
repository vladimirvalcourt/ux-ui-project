// @ts-nocheck - Edge Function (Deno runtime), not browser TypeScript
/**
 * Credential Encryption Service
 * 
 * Handles AES-256-GCM encryption/decryption of provider credentials.
 * This service runs in Edge Functions where the encryption key is available.
 * The frontend never has access to raw credentials or the encryption key.
 */

// Helper to convert hex string to Uint8Array
function hexToBytes(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.substr(i, 2), 16);
  }
  return bytes;
}

export class CredentialService {
  private static getEncryptionKey(): string {
    const key = Deno.env.get('SUPABASE_ENCRYPTION_KEY');
    if (!key) {
      throw new Error('SUPABASE_ENCRYPTION_KEY environment variable not set');
    }
    return key;
  }

  /**
   * Encrypt a credential value using AES-256-GCM
   * @param value - The plaintext credential to encrypt
   * @returns Encrypted data and initialization vector
   */
  static async encrypt(value: string): Promise<{ encrypted: Uint8Array; iv: Uint8Array }> {
    const encoder = new TextEncoder();
    const data = encoder.encode(value);
    const iv = crypto.getRandomValues(new Uint8Array(16));
    
    const key = await crypto.subtle.importKey(
      'raw',
      hexToBytes(this.getEncryptionKey()),
      { name: 'AES-GCM' },
      false,
      ['encrypt']
    );
    
    const encrypted = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      data
    );
    
    return { 
      encrypted: new Uint8Array(encrypted), 
      iv 
    };
  }
  
  /**
   * Decrypt an encrypted credential value
   * @param encrypted - The encrypted credential data
   * @param iv - The initialization vector used during encryption
   * @returns Decrypted plaintext credential
   */
  static async decrypt(encrypted: Uint8Array, iv: Uint8Array): Promise<string> {
    const key = await crypto.subtle.importKey(
      'raw',
      hexToBytes(this.getEncryptionKey()),
      { name: 'AES-GCM' },
      false,
      ['decrypt']
    );
    
    const decrypted = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      encrypted
    );
    
    const decoder = new TextDecoder();
    return decoder.decode(decrypted);
  }

  /**
   * Mask a credential for display (e.g., API key or email)
   * @param credential - The credential to mask
   * @param type - Type of credential ('api_key' or 'email')
   * @returns Masked credential string
   */
  static maskCredential(credential: string, type: 'api_key' | 'email'): string {
    if (type === 'email') {
      // Mask email: j***@gmail.com
      const [localPart, domain] = credential.split('@');
      if (!domain) return '***';
      const maskedLocal = localPart.charAt(0) + '***';
      return `${maskedLocal}@${domain}`;
    } else {
      // Mask API key: sk-...abc123
      if (credential.length <= 8) return '***';
      return `${credential.substring(0, 4)}...${credential.substring(credential.length - 4)}`;
    }
  }
}
