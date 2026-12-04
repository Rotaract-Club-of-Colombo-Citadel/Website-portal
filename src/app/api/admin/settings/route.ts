import { NextResponse } from "next/server";
import { getCurrentMember } from "@/lib/auth";
import { updateSiteSettings } from "@/lib/db";
import { canManageRetention, isExecRole } from "@/lib/rbac";
import { siteSettingsUpdateSchema } from "@/lib/validators";

export async function PATCH(req: Request) {
  const actor = await getCurrentMember();
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const json = await req.json();
    const parsed = siteSettingsUpdateSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid settings payload." },
        { status: 400 }
      );
    }

    if (parsed.data.rejected_retention_months !== undefined) {
      if (!canManageRetention(actor.role)) {
        return NextResponse.json(
          {
            error:
              "RBAC Policy: Only the President, Secretary, or Membership Director may modify applicant data-retention rules.",
          },
          { status: 403 }
        );
      }
    } else if (!isExecRole(actor.role) && !canManageRetention(actor.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const updated = updateSiteSettings(parsed.data, actor);
    return NextResponse.json({ ok: true, settings: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update settings." },
      { status: 500 }
    );
  }
}
