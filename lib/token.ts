import { jwtVerify, SignJWT } from "jose";
import type { Role } from "@prisma/client";

export const SESSION_COOKIE = "session";
export const SESSION_HOURS = 8;

function getKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET manquant ou trop court (32 caractères minimum).");
  }

  return new TextEncoder().encode(secret);
}

export async function signToken(userId: number, role: Role, expiresAt: Date) {
  return new SignJWT({ userId, role })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .sign(getKey());
}

export async function verifyToken(token?: string) {
  if (!token) return null;

  const key = getKey();
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    const userId = payload.userId;
    const role = payload.role;

    if (
      typeof userId !== "number" ||
      !Number.isInteger(userId) ||
      (role !== "RECEPTIONIST" && role !== "DOCTOR" && role !== "PATIENT")
    ) {
      return null;
    }

    return { userId, role };
  } catch {
    return null;
  }
}
