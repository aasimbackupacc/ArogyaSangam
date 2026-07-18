import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';

@Injectable()
export class CryptoService {
  /**
   * Generates a new ECDH Key Pair on the curve25519 or prime256v1 curve.
   * ABDM standard typically uses curve25519 (X25519).
   */
  generateKeyPair() {
    // ABDM currently supports X25519 in its references
    const { publicKey, privateKey } = crypto.generateKeyPairSync('x25519', {
      publicKeyEncoding: { type: 'spki', format: 'der' },
      privateKeyEncoding: { type: 'pkcs8', format: 'der' },
    });

    return {
      publicKey: publicKey.toString('base64'),
      privateKey: privateKey.toString('base64'),
    };
  }

  /**
   * Encrypts the FHIR payload using the recipient's public key, 
   * our private key, and a randomly generated nonce (salt/iv).
   */
  encrypt(
    plainText: string,
    senderPrivateKeyBase64: string,
    receiverPublicKeyBase64: string
  ) {
    const senderPrivateKey = crypto.createPrivateKey({
      key: Buffer.from(senderPrivateKeyBase64, 'base64'),
      format: 'der',
      type: 'pkcs8',
    });

    const receiverPublicKey = crypto.createPublicKey({
      key: Buffer.from(receiverPublicKeyBase64, 'base64'),
      format: 'der',
      type: 'spki',
    });

    // Derive Shared Secret using ECDH
    const sharedSecret = crypto.diffieHellman({
      privateKey: senderPrivateKey,
      publicKey: receiverPublicKey,
    });

    // Generate HKDF (HMAC-based Key Derivation Function) key material
    // Note: ABDM implementation might require specific salt and info for HKDF
    const salt = crypto.randomBytes(32); 
    const keyMaterial = Buffer.from(crypto.hkdfSync('sha256', sharedSecret, salt, Buffer.from(''), 32));

    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', keyMaterial, iv);

    let encrypted = cipher.update(plainText, 'utf8', 'base64');
    encrypted += cipher.final('base64');
    const authTag = cipher.getAuthTag().toString('base64');

    return {
      encryptedData: encrypted,
      keyToShare: senderPrivateKeyBase64, // We share our public key usually, handled by caller
      nonce: iv.toString('base64'),
      authTag,
      salt: salt.toString('base64')
    };
  }

  /**
   * Decrypts the FHIR payload using our private key and the sender's public key.
   */
  decrypt(
    encryptedTextBase64: string,
    receiverPrivateKeyBase64: string,
    senderPublicKeyBase64: string,
    nonceBase64: string,
    authTagBase64: string,
    saltBase64: string
  ) {
    const receiverPrivateKey = crypto.createPrivateKey({
      key: Buffer.from(receiverPrivateKeyBase64, 'base64'),
      format: 'der',
      type: 'pkcs8',
    });

    const senderPublicKey = crypto.createPublicKey({
      key: Buffer.from(senderPublicKeyBase64, 'base64'),
      format: 'der',
      type: 'spki',
    });

    const sharedSecret = crypto.diffieHellman({
      privateKey: receiverPrivateKey,
      publicKey: senderPublicKey,
    });

    const salt = Buffer.from(saltBase64, 'base64');
    const keyMaterial = Buffer.from(crypto.hkdfSync('sha256', sharedSecret, salt, Buffer.from(''), 32));

    const iv = Buffer.from(nonceBase64, 'base64');
    const decipher = crypto.createDecipheriv('aes-256-gcm', keyMaterial, iv);
    decipher.setAuthTag(Buffer.from(authTagBase64, 'base64'));

    let decrypted = decipher.update(encryptedTextBase64, 'base64', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
  }
}
