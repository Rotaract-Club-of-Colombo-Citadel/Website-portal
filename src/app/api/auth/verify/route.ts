import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifyMagicLinkToken,
} from "@/lib/auth";
import { canAccessAdmin } from "@/lib/rbac";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const token = url.searchParams.get("token") || "";
  const member = await verifyMagicLinkToken(token);

  if (!member) {
    return NextResponse.redirect(new URL("/login?error=invalid_or_expired", req.url));
  }

  const session = await signSessionToken(member.id);
  const jar = await cookies();
  jar.set(SESSION_COOKIE_NAME, session, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  const target = canAccessAdmin(member.role) ? "/admin" : "/my-pass";
  return NextResponse.redirect(new URL(target, req.url));
}
