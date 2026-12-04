import { NextResponse } from "next/server";
import {
  lookupProspectiveStatus,
  submitOrientationDetails,
} from "@/lib/db";
import {
  orientationDetailsSchema,
  statusLookupSchema,
} from "@/lib/validators";

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = statusLookupSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide a valid email and reference code." },
        { status: 400 }
      );
    }

    const found = lookupProspectiveStatus(
      parsed.data.email,
      parsed.data.reference_code
    );

    if (!found) {
      // Generic error to prevent applicant enumeration
      return NextResponse.json(
        {
          error:
            "No matching application found. Check your email address and reference code (e.g., RACC-2601).",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      application: {
        full_name: found.full_name,
        reference_code: found.reference_code,
        stage: found.stage,
        preferred_avenues: found.preferred_avenues,
        interview_at: found.interview_at ?? null,
        orientationScore: found.orientationScore,
        hasSubmittedDistrictDetails: Boolean(
          found.nic_passport && found.date_of_birth
        ),
        submitted_at: found.submitted_at,
        updated_at: found.updated_at,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Status lookup failed." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const json = await req.json();
    const parsed = orientationDetailsSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Please check your District registration details.",
        },
        { status: 400 }
      );
    }

    const updated = submitOrientationDetails(parsed.data);
    if (!updated) {
      return NextResponse.json(
        { error: "Could not match your application credentials." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to save District registration details." },
      { status: 500 }
    );
  }
}
