import { getCurrentMember } from "@/lib/auth";
import { getSiteSettings } from "@/lib/db";
import { canManageRetention, isExecRole } from "@/lib/rbac";
import { AdminSettingsClient } from "@/components/AdminSettingsClient";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const actor = await getCurrentMember();
  const settings = getSiteSettings();
  if (!actor) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-[#1B1537] sm:text-3xl">
          Governance, Annual Rollover & Data Retention
        </h1>
        <p className="mt-1 text-sm text-[#564D6E]">
          Manage RI Year rollover configuration and role-restricted applicant
          data retention policies.
        </p>
      </div>

      <AdminSettingsClient
        settings={settings}
        canEditRetention={canManageRetention(actor.role)}
        canEditGeneral={isExecRole(actor.role)}
      />
    </div>
  );
}
