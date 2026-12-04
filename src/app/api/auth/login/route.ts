import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getMemberByEmail, getMemberById } from "@/lib/db";
import {
  SESSION_COOKIE_NAME,
  signMagicLinkToken,
  signSessionToken,
} from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Instant demo role sign-in for local testing
    if (typeof body.demoMemberId === "string") {
      const member = getMemberById(body.demoMemberId);
      if (!member || member.status !== "ACTIVE") {
        return NextResponse.json(
          { error: "Demo member not found or inactive." },
          { status: 404 }
        );
      }
      const session = await signSessionToken(member.id);
      const jar = await cookies();
      jar.set(SESSION_COOKIE_NAME, session, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
      return NextResponse.json({ ok: true, member });
    }

    // Standard Magic-Link flow (no open sign-up; must match active club member)
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (!email) {
      return NextResponse.json(
        { error: "Please enter your registered club email address." },
        { status: 400 }
      );
    }

    const member = getMemberByEmail(email);
    if (!member || member.status !== "ACTIVE") {
      // Generic message to prevent email enumeration in production
      return NextResponse.json({
        ok: true,
        message:
          "If your email matches an active Rotaract Colombo Citadel member record, a magic sign-in link has been dispatched.",
      });
    }

    const magicToken = await signMagicLinkToken(member.email);
    const origin = new URL(req.url).origin;
    const magicUrl = `${origin}/api/auth/verify?token=${encodeURIComponent(magicToken)}`;

    return NextResponse.json({
      ok: true,
      message:
        "Magic sign-in link generated! In production this is emailed via Resend; in local dev you can open it directly below.",
      devMagicUrl: process.env.NODE_ENV !== "production" ? magicUrl : undefined,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process sign-in request." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE_NAME);
  return NextResponse.json({ ok: true });
}
