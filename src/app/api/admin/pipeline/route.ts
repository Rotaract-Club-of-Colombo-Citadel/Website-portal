import { NextResponse } from "next/server";
import { getCurrentMember } from "@/lib/auth";
import {
  inductProspectiveApplicant,
  updateProspectivePipeline,
} from "@/lib/db";
import { canManagePipeline } from "@/lib/rbac";
import { pipelineUpdateSchema } from "@/lib/validators";

export async function PATCH(req: Request) {
  const actor = await getCurrentMember();
  if (!actor || !canManagePipeline(actor.role)) {
    return NextResponse.json(
      {
        error:
          "Forbidden: Only Executive Board or Membership Director can manage the prospective pipeline.",
      },
      { status: 403 }
    );
  }

  try {
    const json = await req.json();
    const parsed = pipelineUpdateSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid pipeline update payload." },
        { status: 400 }
      );
    }

    const updated = updateProspectivePipeline(
      parsed.data.id,
      {
        stage: parsed.data.stage,
        reviewer_notes: parsed.data.reviewer_notes,
        interview_at: parsed.data.interview_at,
      },
      actor
    );

    if (!updated) {
      return NextResponse.json(
        { error: "Application not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, application: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update applicant stage." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const actor = await getCurrentMember();
  if (!actor || !canManagePipeline(actor.role)) {
    return NextResponse.json(
      {
        error:
          "Forbidden: Only Executive Board or Membership Director can induct prospective members.",
      },
      { status: 403 }
    );
  }

  try {
    const json = await req.json();
    const applicationId = typeof json.applicationId === "string" ? json.applicationId : "";
    const riId = typeof json.riId === "string" && json.riId.trim() ? json.riId.trim() : undefined;

    if (!applicationId) {
      return NextResponse.json(
        { error: "Missing applicationId." },
        { status: 400 }
      );
    }

    const inducted = inductProspectiveApplicant(applicationId, actor, riId);
    if (!inducted) {
      return NextResponse.json(
        { error: "Application not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: `${inducted.member.full_name} has been inducted into active membership with digital QR pass generated!`,
      ...inducted,
    });
  } catch {
    return NextResponse.json(
      { error: "Induction transaction failed." },
      { status: 500 }
    );
  }
}
