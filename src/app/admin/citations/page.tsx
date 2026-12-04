import { getCurrentMember } from "@/lib/auth";
import {
  getSiteSettings,
  listAdminEvents,
  listEnrichedCitations,
} from "@/lib/db";
import { AdminCitationsClient } from "@/components/AdminCitationsClient";

export const dynamic = "force-dynamic";

export default async function AdminCitationsPage() {
  const actor = await getCurrentMember();
  if (!actor) return null;

  const settings = getSiteSettings();
  const citations = listEnrichedCitations();
  const events = listAdminEvents();

  return (
    <AdminCitationsClient
      initialCitations={citations}
      events={events}
      actor={actor}
      riYear={settings.ri_year}
    />
  );
}
