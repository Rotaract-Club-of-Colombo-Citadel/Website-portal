import { NextResponse } from "next/server";
import { createProspectiveApplication, listPublicEvents } from "@/lib/db";
import { joinApplicationSchema } from "@/lib/validators";

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = joinApplicationSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid application details.",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    // Anti-bot honeypot check
    if (parsed.data.website_honeypot && parsed.data.website_honeypot.length > 0) {
      return NextResponse.json({ ok: true });
    }

    const { application, isDuplicate } = createProspectiveApplication(parsed.data);

    const nextMeeting = listPublicEvents().find(
      (e) => e.event_type === "GENERAL_MEETING"
    );

    return NextResponse.json({
      ok: true,
      isDuplicate,
      reference_code: application.reference_code,
      stage: application.stage,
      nextMeeting: nextMeeting
        ? {
            title: nextMeeting.title,
            start_time: nextMeeting.start_time,
            venue: nextMeeting.venue,
            slug: nextMeeting.slug,
          }
        : null,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not submit your application. Please try again." },
      { status: 500 }
    );
  }
}
