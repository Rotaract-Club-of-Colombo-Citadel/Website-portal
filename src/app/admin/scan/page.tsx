import {
  listAdminEvents,
  listMembers,
  listProspectiveApplications,
} from "@/lib/db";
import { SaaScannerClient } from "@/components/SaaScannerClient";

export const dynamic = "force-dynamic";

export default function AdminScanPage() {
  const events = listAdminEvents();
  const members = listMembers();
  const prospectives = listProspectiveApplications();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl tracking-wide uppercase text-white sm:text-3xl">
          Sergeant-at-Arms Mobile QR Check-In Desk
        </h1>
        <p className="mt-1 text-sm text-white/65">
          Dual-mode attendance desk with live camera scanning, duplicate
          protection, prospective orientation scoring, and IndexedDB offline
          sync.
        </p>
      </div>

      <SaaScannerClient
        events={events}
        members={members}
        prospectives={prospectives}
      />
    </div>
  );
}
