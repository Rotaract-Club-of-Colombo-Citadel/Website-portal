import { getCurrentMember } from "@/lib/auth";
import { listProspectiveApplications } from "@/lib/db";
import { canManagePipeline } from "@/lib/rbac";
import { PipelineKanbanClient } from "@/components/PipelineKanbanClient";

export const dynamic = "force-dynamic";

export default async function AdminPipelinePage() {
  const actor = await getCurrentMember();
  const apps = listProspectiveApplications();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-[#1B1537] sm:text-3xl">
          Prospective Membership Pipeline
        </h1>
        <p className="mt-1 text-sm text-[#564D6E]">
          Track applicants from Applied → Interview → Orientation → One-Click
          Induction (automatically creating their active member profile,
          generating a QR pass token, and migrating prior guest attendance).
        </p>
      </div>

      <PipelineKanbanClient
        initialApps={apps}
        canEdit={actor ? canManagePipeline(actor.role) : false}
      />
    </div>
  );
}
