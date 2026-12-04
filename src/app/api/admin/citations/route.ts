import { NextResponse } from "next/server";
import { getCurrentMember } from "@/lib/auth";
import {
  addCitationEvidence,
  listEnrichedCitations,
  runCitationDeadlineSweep,
  updateCitationRecord,
} from "@/lib/db";
import { canEditCitation, canVerifyCitation, isExecRole } from "@/lib/rbac";
import { citationEvidenceSchema, citationUpdateSchema } from "@/lib/validators";

export async function PATCH(req: Request) {
  const actor = await getCurrentMember();
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const json = await req.json();
    const parsed = citationUpdateSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid citation update." },
        { status: 400 }
      );
    }

    const existing = listEnrichedCitations().find((c) => c.id === parsed.data.id);
    if (!existing) {
      return NextResponse.json({ error: "Citation not found" }, { status: 404 });
    }

    if (!canEditCitation(actor, existing)) {
      return NextResponse.json(
        {
          error:
            "RBAC Restriction: Avenue Directors can only update criteria assigned to them or their avenue.",
        },
        { status: 403 }
      );
    }

    if (parsed.data.status === "VERIFIED" && !canVerifyCitation(actor.role)) {
      return NextResponse.json(
        {
          error:
            "Only the President, Secretary, or Super Admin can give final VERIFIED sign-off.",
        },
        { status: 403 }
      );
    }

    const updated = updateCitationRecord(parsed.data.id, parsed.data, actor);
    return NextResponse.json({ ok: true, citation: updated });
  } catch {
    return NextResponse.json(
      { error: "Citation update failed." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const actor = await getCurrentMember();
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const json = await req.json();

    if (json.action === "RUN_DEADLINE_REMINDERS") {
      if (!isExecRole(actor.role)) {
        return NextResponse.json(
          { error: "Executive role required to trigger reminder dispatch." },
          { status: 403 }
        );
      }
      const dispatched = runCitationDeadlineSweep();
      return NextResponse.json({ ok: true, dispatched });
    }

    const parsed = citationEvidenceSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid evidence details." },
        { status: 400 }
      );
    }

    const existing = listEnrichedCitations().find(
      (c) => c.id === parsed.data.citation_id
    );
    if (!existing || !canEditCitation(actor, existing)) {
      return NextResponse.json(
        { error: "Not authorized to upload evidence for this criterion." },
        { status: 403 }
      );
    }

    const evidence = addCitationEvidence(parsed.data, actor);
    return NextResponse.json({ ok: true, evidence });
  } catch {
    return NextResponse.json(
      { error: "Failed to process citation action." },
      { status: 500 }
    );
  }
}
