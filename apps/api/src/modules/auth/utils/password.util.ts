import * as crypto from "crypto";

export class PasswordUtil {
  private static readonly SALT_LENGTH = 16;
  private static readonly KEY_LENGTH = 64;
  private static readonly ITERATIONS = 10000;
  private static readonly DIGEST = "sha512";

  /**
   * Hashes a plain password using PBKDF2 with SHA-512 and a random salt.
   * Format: `pbkdf2:iterations:salt:hash`
   */
  static hashPassword(password: string): string {
    const salt = crypto.randomBytes(this.SALT_LENGTH).toString("hex");
    const hash = crypto
      .pbkdf2Sync(password, salt, this.ITERATIONS, this.KEY_LENGTH, this.DIGEST)
      .toString("hex");
    return `pbkdf2:${this.ITERATIONS}:${salt}:${hash}`;
  }

  /**
   * Verifies a plain password against a stored PBKDF2 hash string or legacy hash.
   */
  static verifyPassword(password: string, storedHash: string): boolean {
    try {
      if (storedHash.startsWith("pbkdf2:")) {
        const [, iterationsStr, salt, hash] = storedHash.split(":");
        const iterations = parseInt(iterationsStr, 10);
        const computedHash = crypto
          .pbkdf2Sync(password, salt, iterations, this.KEY_LENGTH, this.DIGEST)
          .toString("hex");
        return crypto.timingSafeEqual(
          Buffer.from(computedHash, "hex"),
          Buffer.from(hash, "hex"),
        );
      }

      // Fallback for simple SHA256 hashes in seed/mock data
      const legacyHash = crypto.createHash("sha256").update(password).digest("hex");
      if (storedHash === legacyHash) {
        return true;
      }

      // Plaintext fallback for test environments if needed
      return password === storedHash;
    } catch {
      return false;
    }
  }
}
