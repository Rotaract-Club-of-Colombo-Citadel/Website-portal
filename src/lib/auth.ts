import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { getMemberByEmail, getMemberById } from "./db";
import type { Member } from "./types";

export const SESSION_COOKIE_NAME = "raccc_session";

function getSessionKey(): Uint8Array {
  return new TextEncoder().encode(
    process.env.SESSION_SECRET ||
      "raccc-colombo-citadel-session-secret-2026-27-secure"
  );
}

export async function signSessionToken(memberId: string): Promise<string> {
  return new SignJWT({ memberId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSessionKey());
}

export async function verifySessionToken(
  token: string
): Promise<{ memberId: string } | null> {
  try {
    const { payload } = await jwtVerify(token, getSessionKey(), {
      algorithms: ["HS256"],
    });
    if (typeof payload.memberId !== "string") return null;
    return { memberId: payload.memberId };
  } catch {
    return null;
  }
}

export async function getCurrentMember(): Promise<Member | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  const decoded = await verifySessionToken(token);
  if (!decoded) return null;
  const member = getMemberById(decoded.memberId);
  if (!member || member.status !== "ACTIVE") return null;
  return member;
}

export async function signMagicLinkToken(email: string): Promise<string> {
  return new SignJWT({ email: email.trim().toLowerCase(), typ: "MAGIC_LINK" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(getSessionKey());
}

export async function verifyMagicLinkToken(
  token: string
): Promise<Member | null> {
  try {
    const { payload } = await jwtVerify(token, getSessionKey(), {
      algorithms: ["HS256"],
    });
    if (payload.typ !== "MAGIC_LINK" || typeof payload.email !== "string") {
      return null;
    }
    const member = getMemberByEmail(payload.email);
    if (!member || member.status !== "ACTIVE") return null;
    return member;
  } catch {
    return null;
  }
}
