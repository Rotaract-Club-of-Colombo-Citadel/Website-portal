import { getCurrentMember } from "@/lib/auth";
import { listMembers } from "@/lib/db";
import { canManageMembers, canPromoteRoles } from "@/lib/rbac";
import { AdminMembersClient } from "@/components/AdminMembersClient";

export const dynamic = "force-dynamic";

export default async function AdminMembersPage() {
  const actor = await getCurrentMember();
  const members = listMembers();

  return (
    <AdminMembersClient
      initialMembers={members}
      canEditMembers={actor ? canManageMembers(actor.role) : false}
      canPromote={actor ? canPromoteRoles(actor.role) : false}
    />
  );
}
