import type { Citation, ClubAvenue, Member, MemberRole } from "./types";

export const ROLE_LABELS: Record<MemberRole, string> = {
  SUPER_ADMIN: "Super Admin",
  PRESIDENT: "President",
  VP: "Vice President",
  SECRETARY: "Secretary",
  TREASURER: "Treasurer",
  MEMBERSHIP_DIRECTOR: "Membership Director",
  DIRECTOR: "Avenue Director",
  SAA: "Sergeant-at-Arms",
  MEMBER: "General Member",
};

export function isExecRole(role: MemberRole): boolean {
  return (
    role === "SUPER_ADMIN" ||
    role === "PRESIDENT" ||
    role === "VP" ||
    role === "SECRETARY"
  );
}

export function canAccessAdmin(role: MemberRole): boolean {
  return role !== "MEMBER";
}

/**
 * Per confirmed decision: Data-retention approval is restricted strictly to
 * President, Secretary, and Membership Director (plus Super Admin).
 */
export function canManageRetention(role: MemberRole): boolean {
  return (
    role === "SUPER_ADMIN" ||
    role === "PRESIDENT" ||
    role === "SECRETARY" ||
    role === "MEMBERSHIP_DIRECTOR"
  );
}

export function canManageMembers(role: MemberRole): boolean {
  return isExecRole(role) || role === "MEMBERSHIP_DIRECTOR";
}

export function canPromoteRoles(role: MemberRole): boolean {
  return role === "SUPER_ADMIN" || role === "PRESIDENT" || role === "SECRETARY";
}

export function canManagePipeline(role: MemberRole): boolean {
  return isExecRole(role) || role === "MEMBERSHIP_DIRECTOR";
}

export function canScanAttendance(role: MemberRole): boolean {
  return (
    isExecRole(role) ||
    role === "SAA" ||
    role === "DIRECTOR" ||
    role === "MEMBERSHIP_DIRECTOR"
  );
}

export function canManageEvent(
  member: Pick<Member, "role" | "avenue">,
  targetAvenue: ClubAvenue
): boolean {
  if (isExecRole(member.role)) return true;
  if (member.role === "DIRECTOR" && member.avenue === targetAvenue) return true;
  return false;
}

export function canEditCitation(
  member: Pick<Member, "id" | "role" | "avenue">,
  citation: Pick<Citation, "owner_avenue" | "assigned_director_id">
): boolean {
  if (isExecRole(member.role)) return true;
  if (
    member.role === "DIRECTOR" &&
    (citation.assigned_director_id === member.id ||
      (citation.owner_avenue && member.avenue === citation.owner_avenue))
  ) {
    return true;
  }
  return false;
}

export function canVerifyCitation(role: MemberRole): boolean {
  return role === "SUPER_ADMIN" || role === "PRESIDENT" || role === "SECRETARY";
}
