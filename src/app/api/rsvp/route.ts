import { NextResponse } from "next/server";
import { createEventRsvp, createPartnerInquiry } from "@/lib/db";
import { partnerInquirySchema, rsvpSchema } from "@/lib/validators";

export async function POST(req: Request) {
  try {
    const json = await req.json();

    if (json.kind === "PARTNER_INQUIRY") {
      const parsed = partnerInquirySchema.safeParse(json);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid inquiry form." },
          { status: 400 }
        );
      }
      const inquiry = createPartnerInquiry(parsed.data);
      return NextResponse.json({ ok: true, inquiry });
    }

    const parsed = rsvpSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid RSVP details." },
        { status: 400 }
      );
    }
    const result = createEventRsvp(parsed.data);
    return NextResponse.json({ ok: true, ...result });
  } catch {
    return NextResponse.json(
      { error: "Request could not be completed." },
      { status: 500 }
    );
  }
}
