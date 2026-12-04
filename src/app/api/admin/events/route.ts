import { NextResponse } from "next/server";
import { getCurrentMember } from "@/lib/auth";
import { createClubEvent } from "@/lib/db";
import { canManageEvent } from "@/lib/rbac";
import { eventCreateSchema } from "@/lib/validators";

export async function POST(req: Request) {
  const actor = await getCurrentMember();
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const json = await req.json();
    const parsed = eventCreateSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid event details." },
        { status: 400 }
      );
    }

    if (!canManageEvent(actor, parsed.data.avenue)) {
      return NextResponse.json(
        {
          error: `RBAC Restriction: Your role (${actor.role}) can only create events under ${actor.avenue ?? "assigned avenues"}.`,
        },
        { status: 403 }
      );
    }

    const created = createClubEvent(parsed.data, actor);
    return NextResponse.json({ ok: true, event: created });
  } catch {
    return NextResponse.json(
      { error: "Failed to create event." },
      { status: 500 }
    );
  }
}
