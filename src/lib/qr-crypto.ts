import crypto from "node:crypto";
import { SignJWT, jwtVerify } from "jose";

const DEFAULT_PASS_SECRET =
  process.env.QR_PASS_JWT_SECRET ||
  "raccc-colombo-citadel-pass-jwt-secret-key-2026-27";

function getPassSecretKey(): Uint8Array {
  return new TextEncoder().encode(DEFAULT_PASS_SECRET);
}

export interface MemberPassPayload {
  memberId: string;
  qrToken: string;
  fullName: string;
  role: string;
}

/**
 * Mode 1 — Signs a short-lived (5-minute) JWT for `/my-pass`.
 * Prevents static screenshot sharing while binding to `member.qr_token` for instant revocation.
 */
export async function signMemberPassJwt(
  payload: MemberPassPayload,
  expiresInSeconds = 300
): Promise<{ token: string; expiresAt: number }> {
  const nowSec = Math.floor(Date.now() / 1000);
  const exp = nowSec + expiresInSeconds;

  const token = await new SignJWT({
    qrt: payload.qrToken,
    name: payload.fullName,
    role: payload.role,
    typ: "RACCC_PASS",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.memberId)
    .setIssuedAt(nowSec)
    .setExpirationTime(exp)
    .sign(getPassSecretKey());

  return { token: `RACCC_PASS:${token}`, expiresAt: exp * 1000 };
}

export async function verifyMemberPassJwt(
  rawQrText: string
): Promise<MemberPassPayload | null> {
  try {
    const rawToken = rawQrText.startsWith("RACCC_PASS:")
      ? rawQrText.slice("RACCC_PASS:".length)
      : rawQrText;

    const { payload } = await jwtVerify(rawToken, getPassSecretKey(), {
      algorithms: ["HS256"],
    });

    if (
      payload.typ !== "RACCC_PASS" ||
      typeof payload.sub !== "string" ||
      typeof payload.qrt !== "string"
    ) {
      return null;
    }

    return {
      memberId: payload.sub,
      qrToken: payload.qrt,
      fullName: typeof payload.name === "string" ? payload.name : "",
      role: typeof payload.role === "string" ? payload.role : "MEMBER",
    };
  } catch {
    return null;
  }
}

/**
 * Mode 2 — Rotating Event Venue QR Code (`HMAC(event_id + minute_bucket, checkin_secret)`).
 * Refreshes every 60 seconds; verifier accepts current bucket ± 1 for clock skew.
 */
export function getMinuteBucket(timestampMs = Date.now()): number {
  return Math.floor(timestampMs / 60_000);
}

export function computeVenueHmac(
  eventId: string,
  minuteBucket: number,
  checkinSecret: string
): string {
  return crypto
    .createHmac("sha256", checkinSecret)
    .update(`${eventId}:${minuteBucket}`)
    .digest("hex");
}

export function generateVenueQrPayload(
  eventId: string,
  checkinSecret: string,
  timestampMs = Date.now()
): { qrPayload: string; minuteBucket: number; validUntilMs: number } {
  const bucket = getMinuteBucket(timestampMs);
  const sig = computeVenueHmac(eventId, bucket, checkinSecret);
  return {
    qrPayload: `RACCC_VENUE:${eventId}:${bucket}:${sig}`,
    minuteBucket: bucket,
    validUntilMs: (bucket + 1) * 60_000,
  };
}

export function verifyVenueQrPayload(
  qrPayload: string,
  lookupSecret: (eventId: string) => string | null,
  nowMs = Date.now()
): { valid: boolean; eventId?: string; reason?: string } {
  if (!qrPayload.startsWith("RACCC_VENUE:")) {
    return { valid: false, reason: "Invalid venue QR prefix" };
  }
  const parts = qrPayload.split(":");
  if (parts.length !== 4) {
    return { valid: false, reason: "Malformed venue QR payload" };
  }
  const [, eventId, bucketStr, providedHex] = parts;
  const bucket = Number.parseInt(bucketStr, 10);
  if (!eventId || Number.isNaN(bucket) || !/^[0-9a-f]{64}$/i.test(providedHex)) {
    return { valid: false, reason: "Malformed signature or bucket" };
  }

  const currentBucket = getMinuteBucket(nowMs);
  if (Math.abs(currentBucket - bucket) > 1) {
    return { valid: false, reason: "Venue QR code expired (rotates every 60s)" };
  }

  const secret = lookupSecret(eventId);
  if (!secret) {
    return { valid: false, reason: "Event not found" };
  }

  const expectedHex = computeVenueHmac(eventId, bucket, secret);
  const expectedBuf = Buffer.from(expectedHex, "hex");
  const providedBuf = Buffer.from(providedHex, "hex");

  if (
    expectedBuf.length !== providedBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, providedBuf)
  ) {
    return { valid: false, reason: "Invalid cryptographic signature" };
  }

  return { valid: true, eventId };
}
