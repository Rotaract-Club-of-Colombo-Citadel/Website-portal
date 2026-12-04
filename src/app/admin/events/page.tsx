import { getCurrentMember } from "@/lib/auth";
import { listAdminEvents } from "@/lib/db";
import { AdminEventsClient } from "@/components/AdminEventsClient";

export const dynamic = "force-dynamic";

export default async function AdminEventsPage() {
  const actor = await getCurrentMember();
  const events = listAdminEvents();
  if (!actor) return null;

  return <AdminEventsClient events={events} actor={actor} />;
}
