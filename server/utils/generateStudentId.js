import crypto from "node:crypto";
import User from "../models/User.js";

/**
 * Generates a unique 6-digit numeric Student ID (100000 - 999999).
 */
export async function generateUniqueStudentId() {
  const maxAttempts = 20;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const candidate = String(crypto.randomInt(100000, 1000000));
    const existing = await User.exists({ studentId: candidate });
    if (!existing) {
      return candidate;
    }
  }

  throw new Error("Unable to generate a unique 6-digit Student ID");
}
