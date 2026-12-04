import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createInitialSeedData } from "./seed-data";
import type {
  ApplicationStage,
  AttendanceRecord,
  AuditLogEntry,
  CheckInMethod,
  Citation,
  CitationEvidence,
  CitationStatus,
  ClubAvenue,
  ClubEvent,
  DatabaseSchema,
  EventRSVP,
  Member,
  MemberRole,
  MemberStatus,
  PartnerInquiry,
  ProspectiveApplication,
  PublicClubEvent,
  SiteSettings,
} from "./types";

const DATA_DIR = path.join(process.cwd(), ".data");
const DB_FILE = path.join(DATA_DIR, "raccc-db.json");

export function readDb(): DatabaseSchema {
  if (!fs.existsSync(DB_FILE)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const initial = createInitialSeedData();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
  const raw = fs.readFileSync(DB_FILE, "utf8");
  return JSON.parse(raw) as DatabaseSchema;
}

export function writeDb(db: DatabaseSchema): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmpFile, DB_FILE);
}

export function appendAudit(
  db: DatabaseSchema,
  actor: Pick<Member, "id" | "full_name"> | null,
  action: string,
  entityType: string,
  entityId: string,
  metadata: Record<string, unknown> = {}
): AuditLogEntry {
  const entry: AuditLogEntry = {
    id: crypto.randomUUID(),
    actor_member_id: actor?.id ?? null,
    actor_name: actor?.full_name ?? "System",
    action,
    entity_type: entityType,
    entity_id: entityId,
    metadata,
    created_at: new Date().toISOString(),
  };
  db.audit_log.unshift(entry);
  return entry;
}

// ---------------------------------------------------------------------------
// Public & Settings Queries
// ---------------------------------------------------------------------------

export function getSiteSettings(): SiteSettings {
  return readDb().site_settings;
}

export function updateSiteSettings(
  updates: Partial<SiteSettings>,
  actor: Pick<Member, "id" | "full_name">
): SiteSettings {
  const db = readDb();
  const prevRetention = db.site_settings.rejected_retention_months;
  db.site_settings = {
    ...db.site_settings,
    ...updates,
    updated_by: actor.id,
    updated_at: new Date().toISOString(),
  };
  appendAudit(db, actor, "UPDATE_SITE_SETTINGS", "site_settings", "1", {
    updated_fields: Object.keys(updates),
    previous_retention_months: prevRetention,
    new_retention_months: db.site_settings.rejected_retention_months,
  });
  writeDb(db);
  return db.site_settings;
}

export function getClubQuickStats() {
  const db = readDb();
  const activeMembers = db.members.filter((m) => m.status === "ACTIVE").length;
  const completedProjects = db.events.filter((e) => e.event_type === "PROJECT").length;
  const totalCheckIns = db.event_attendance.length;
  const verifiedCitations = db.citations.filter(
    (c) => c.status === "VERIFIED" || c.status === "EVIDENCE_UPLOADED"
  ).length;
  return {
    activeMembers: Math.max(activeMembers, 58), // Reflects full active Citadel pool
    registeredPortalMembers: activeMembers,
    completedProjects: completedProjects + 14,
    serviceHours: 2450 + totalCheckIns * 3,
    yearsOfService:
      new Date().getFullYear() -
      new Date(db.site_settings.charter_date).getFullYear(),
    citationsOnTrack: verifiedCitations,
    totalCitations: db.citations.length,
  };
}

export function listBoardTerms(riYear?: string) {
  const db = readDb();
  const list = riYear
    ? db.board_terms.filter((b) => b.ri_year === riYear)
    : db.board_terms;
  return [...list].sort((a, b) => a.sort_order - b.sort_order);
}

// ---------------------------------------------------------------------------
// Members & Engagement Analytics
// ---------------------------------------------------------------------------

export function listMembers(): Member[] {
  return readDb().members;
}

export function getMemberById(id: string): Member | null {
  return readDb().members.find((m) => m.id === id) ?? null;
}

export function getMemberByEmail(email: string): Member | null {
  const norm = email.trim().toLowerCase();
  return readDb().members.find((m) => m.email.toLowerCase() === norm) ?? null;
}

export function updateMemberRecord(
  memberId: string,
  patch: Partial<Pick<Member, "role" | "avenue" | "status" | "ri_id" | "phone">>,
  actor: Pick<Member, "id" | "full_name">
): Member | null {
  const db = readDb();
  const idx = db.members.findIndex((m) => m.id === memberId);
  if (idx === -1) return null;
  const before = { ...db.members[idx] };
  db.members[idx] = { ...db.members[idx], ...patch };
  appendAudit(db, actor, "UPDATE_MEMBER", "members", memberId, {
    before_role: before.role,
    after_role: db.members[idx].role,
    before_status: before.status,
    after_status: db.members[idx].status,
  });
  writeDb(db);
  return db.members[idx];
}

export function rotateMemberQrToken(memberId: string): Member | null {
  const db = readDb();
  const idx = db.members.findIndex((m) => m.id === memberId);
  if (idx === -1) return null;
  db.members[idx].qr_token = crypto.randomUUID();
  writeDb(db);
  return db.members[idx];
}

export interface MemberEngagementRow {
  member: Member;
  meetingsAttended: number;
  totalMeetings: number;
  meetingPct: number;
  projectsAttended: number;
  totalProjects: number;
  projectPct: number;
  totalAttended: number;
  overallPct: number;
  inactiveFlag: boolean;
}

export function getMemberEngagementAnalytics(): MemberEngagementRow[] {
  const db = readDb();
  const meetings = new Set(
    db.events.filter((e) => e.event_type === "GENERAL_MEETING").map((e) => e.id)
  );
  const projects = new Set(
    db.events.filter((e) => e.event_type !== "GENERAL_MEETING").map((e) => e.id)
  );
  const totalMeetings = Math.max(meetings.size, 1);
  const totalProjects = Math.max(projects.size, 1);
  const totalEvents = Math.max(db.events.length, 1);

  return db.members
    .filter((m) => m.status === "ACTIVE")
    .map((member) => {
      const logs = db.event_attendance.filter((a) => a.member_id === member.id);
      const meetingsAttended = logs.filter((a) => meetings.has(a.event_id)).length;
      const projectsAttended = logs.filter((a) => projects.has(a.event_id)).length;
      const totalAttended = logs.length;
      const overallPct = Math.round((totalAttended / totalEvents) * 100);
      return {
        member,
        meetingsAttended,
        totalMeetings: meetings.size,
        meetingPct:
          meetings.size === 0
            ? 0
            : Math.round((meetingsAttended / totalMeetings) * 100),
        projectsAttended,
        totalProjects: projects.size,
        projectPct:
          projects.size === 0
            ? 0
            : Math.round((projectsAttended / totalProjects) * 100),
        totalAttended,
        overallPct,
        inactiveFlag: totalAttended === 0,
      };
    })
    .sort((a, b) => b.totalAttended - a.totalAttended);
}

// ---------------------------------------------------------------------------
// Prospective Applications & Transactional One-Click Induction
// ---------------------------------------------------------------------------

function generateReferenceCode(existingCodes: Set<string>): string {
  for (let i = 0; i < 20; i++) {
    const num = crypto.randomInt(1000, 9999);
    const code = `RACC-${num}`;
    if (!existingCodes.has(code)) return code;
  }
  return `RACC-${Date.now().toString().slice(-5)}`;
}

export interface ProspectiveWithEligibility extends ProspectiveApplication {
  orientationScore: number;
}

export function listProspectiveApplications(): ProspectiveWithEligibility[] {
  const db = readDb();
  return db.prospective_applications.map((app) => {
    const attended = db.event_attendance.filter(
      (a) => a.prospective_id === app.id
    ).length;
    return {
      ...app,
      orientationScore: attended,
    };
  });
}

export function createProspectiveApplication(input: {
  full_name: string;
  email: string;
  phone: string;
  occupation_or_university: string;
  preferred_avenues: ClubAvenue[];
  skills: string[];
  motivation_statement: string;
  referral_member_id?: string | null;
}): { application: ProspectiveApplication; isDuplicate: boolean } {
  const db = readDb();
  const normEmail = input.email.trim().toLowerCase();
  const existing = db.prospective_applications.find(
    (p) => p.email.toLowerCase() === normEmail && p.stage !== "REJECTED"
  );
  if (existing) {
    return { application: existing, isDuplicate: true };
  }

  const codes = new Set(db.prospective_applications.map((p) => p.reference_code));
  const now = new Date().toISOString();
  const created: ProspectiveApplication = {
    id: crypto.randomUUID(),
    reference_code: generateReferenceCode(codes),
    full_name: input.full_name.trim(),
    email: normEmail,
    phone: input.phone.trim(),
    occupation_or_university: input.occupation_or_university.trim(),
    preferred_avenues: input.preferred_avenues,
    skills: input.skills,
    motivation_statement: input.motivation_statement.trim(),
    referral_member_id: input.referral_member_id || null,
    stage: "APPLIED",
    email_verified_at: now,
    submitted_at: now,
    updated_at: now,
  };

  db.prospective_applications.unshift(created);
  writeDb(db);
  return { application: created, isDuplicate: false };
}

export function lookupProspectiveStatus(
  email: string,
  referenceCode: string
): ProspectiveWithEligibility | null {
  const db = readDb();
  const normEmail = email.trim().toLowerCase();
  const normCode = referenceCode.trim().toUpperCase();
  const app = db.prospective_applications.find(
    (p) =>
      p.email.toLowerCase() === normEmail &&
      p.reference_code.toUpperCase() === normCode
  );
  if (!app) return null;
  const orientationScore = db.event_attendance.filter(
    (a) => a.prospective_id === app.id
  ).length;
  return { ...app, orientationScore };
}

export function submitOrientationDetails(input: {
  email: string;
  reference_code: string;
  date_of_birth: string;
  nic_passport: string;
  cv_url?: string;
  photo_url?: string;
}): ProspectiveApplication | null {
  const db = readDb();
  const normEmail = input.email.trim().toLowerCase();
  const normCode = input.reference_code.trim().toUpperCase();
  const idx = db.prospective_applications.findIndex(
    (p) =>
      p.email.toLowerCase() === normEmail &&
      p.reference_code.toUpperCase() === normCode
  );
  if (idx === -1) return null;

  db.prospective_applications[idx] = {
    ...db.prospective_applications[idx],
    date_of_birth: input.date_of_birth,
    nic_passport: input.nic_passport,
    cv_url: input.cv_url || db.prospective_applications[idx].cv_url,
    photo_url: input.photo_url || db.prospective_applications[idx].photo_url,
    updated_at: new Date().toISOString(),
  };
  writeDb(db);
  return db.prospective_applications[idx];
}

export function updateProspectivePipeline(
  id: string,
  patch: {
    stage?: ApplicationStage;
    reviewer_notes?: string;
    interview_at?: string | null;
  },
  actor: Pick<Member, "id" | "full_name">
): ProspectiveApplication | null {
  const db = readDb();
  const idx = db.prospective_applications.findIndex((p) => p.id === id);
  if (idx === -1) return null;

  const prevStage = db.prospective_applications[idx].stage;
  db.prospective_applications[idx] = {
    ...db.prospective_applications[idx],
    ...patch,
    updated_at: new Date().toISOString(),
  };

  appendAudit(db, actor, "UPDATE_APPLICATION_STAGE", "prospective_applications", id, {
    from_stage: prevStage,
    to_stage: db.prospective_applications[idx].stage,
  });
  writeDb(db);
  return db.prospective_applications[idx];
}

export function inductProspectiveApplicant(
  applicationId: string,
  actor: Pick<Member, "id" | "full_name">,
  riId?: string
): { member: Member; application: ProspectiveApplication } | null {
  const db = readDb();
  const appIdx = db.prospective_applications.findIndex(
    (p) => p.id === applicationId
  );
  if (appIdx === -1) return null;
  const app = db.prospective_applications[appIdx];

  let member = db.members.find(
    (m) => m.email.toLowerCase() === app.email.toLowerCase()
  );

  if (!member) {
    member = {
      id: crypto.randomUUID(),
      ri_id: riId || null,
      full_name: app.full_name,
      email: app.email.toLowerCase(),
      phone: app.phone,
      role: "MEMBER" as MemberRole,
      avenue: app.preferred_avenues[0] ?? "Club Service",
      qr_token: crypto.randomUUID(),
      status: "ACTIVE" as MemberStatus,
      joined_at: new Date().toISOString().slice(0, 10),
    };
    db.members.unshift(member);
  } else {
    member.status = "ACTIVE";
  }

  // Migrate prior prospective guest check-ins to the newly inducted member_id
  for (const att of db.event_attendance) {
    if (att.prospective_id === app.id && !att.member_id) {
      att.member_id = member.id;
    }
  }

  db.prospective_applications[appIdx] = {
    ...app,
    stage: "APPROVED",
    inducted_member_id: member.id,
    updated_at: new Date().toISOString(),
  };

  appendAudit(
    db,
    actor,
    "INDUCT_PROSPECTIVE",
    "prospective_applications",
    applicationId,
    {
      new_member_id: member.id,
      member_email: member.email,
      reference_code: app.reference_code,
    }
  );

  writeDb(db);
  return { member, application: db.prospective_applications[appIdx] };
}

// ---------------------------------------------------------------------------
// Events, RSVPs & Dual-Mode Attendance
// ---------------------------------------------------------------------------

function stripEventSecret(event: ClubEvent): PublicClubEvent {
  const { checkin_secret: _secret, ...rest } = event;
  return rest;
}

export function listPublicEvents(): PublicClubEvent[] {
  return readDb()
    .events.filter((e) => e.is_public)
    .sort((a, b) => b.start_time.localeCompare(a.start_time))
    .map(stripEventSecret);
}

export function getPublicEventBySlug(slug: string): PublicClubEvent | null {
  const found = readDb().events.find((e) => e.slug === slug && e.is_public);
  return found ? stripEventSecret(found) : null;
}

export function listAdminEvents(): ClubEvent[] {
  return [...readDb().events].sort((a, b) =>
    b.start_time.localeCompare(a.start_time)
  );
}

export function getAdminEventById(id: string): ClubEvent | null {
  return readDb().events.find((e) => e.id === id) ?? null;
}

function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function createClubEvent(
  input: Omit<
    ClubEvent,
    "id" | "slug" | "checkin_secret" | "created_at" | "gallery_urls" | "partner_logos"
  >,
  actor: Pick<Member, "id" | "full_name">
): ClubEvent {
  const db = readDb();
  const baseSlug = slugify(input.title);
  const exists = db.events.some((e) => e.slug === baseSlug);
  const slug = exists ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

  const created: ClubEvent = {
    ...input,
    id: crypto.randomUUID(),
    slug,
    gallery_urls: [],
    partner_logos: [],
    checkin_secret: crypto.randomBytes(24).toString("hex"),
    created_by: actor.id,
    created_at: new Date().toISOString(),
  };

  db.events.unshift(created);
  appendAudit(db, actor, "CREATE_EVENT", "events", created.id, {
    title: created.title,
    avenue: created.avenue,
  });
  writeDb(db);
  return created;
}

export function createEventRsvp(
  input: Omit<EventRSVP, "id" | "created_at">
): { rsvp: EventRSVP; alreadyRegistered: boolean } {
  const db = readDb();
  const normEmail = input.email.trim().toLowerCase();
  const existing = db.rsvps.find(
    (r) => r.event_id === input.event_id && r.email.toLowerCase() === normEmail
  );
  if (existing) {
    return { rsvp: existing, alreadyRegistered: true };
  }
  const rsvp: EventRSVP = {
    ...input,
    id: crypto.randomUUID(),
    email: normEmail,
    created_at: new Date().toISOString(),
  };
  db.rsvps.unshift(rsvp);
  writeDb(db);
  return { rsvp, alreadyRegistered: false };
}

export function listEventAttendanceDetailed(eventId: string) {
  const db = readDb();
  return db.event_attendance
    .filter((a) => a.event_id === eventId)
    .map((a) => {
      const member = a.member_id
        ? db.members.find((m) => m.id === a.member_id)
        : null;
      const prospective = a.prospective_id
        ? db.prospective_applications.find((p) => p.id === a.prospective_id)
        : null;
      return {
        ...a,
        displayName:
          member?.full_name ??
          prospective?.full_name ??
          a.guest_name ??
          "Guest",
        badge: member
          ? member.role
          : prospective
          ? "PROSPECTIVE"
          : "VISITING / GUEST",
      };
    })
    .sort((a, b) => b.checked_in_at.localeCompare(a.checked_in_at));
}

export function recordEventAttendance(params: {
  event_id: string;
  member_id?: string | null;
  prospective_id?: string | null;
  guest_name?: string | null;
  check_in_method: CheckInMethod;
  checked_in_by?: string | null;
  idempotency_key?: string;
}): {
  duplicate: boolean;
  record: AttendanceRecord;
  subjectName: string;
  subjectCategory: string;
} {
  const db = readDb();

  if (params.idempotency_key) {
    const byIdem = db.event_attendance.find(
      (a) => a.idempotency_key === params.idempotency_key
    );
    if (byIdem) {
      return {
        duplicate: true,
        record: byIdem,
        subjectName: resolveAttendanceName(db, byIdem),
        subjectCategory: resolveAttendanceCategory(db, byIdem),
      };
    }
  }

  if (params.member_id) {
    const existing = db.event_attendance.find(
      (a) => a.event_id === params.event_id && a.member_id === params.member_id
    );
    if (existing) {
      return {
        duplicate: true,
        record: existing,
        subjectName: resolveAttendanceName(db, existing),
        subjectCategory: resolveAttendanceCategory(db, existing),
      };
    }
  }

  if (params.prospective_id) {
    const existing = db.event_attendance.find(
      (a) =>
        a.event_id === params.event_id &&
        a.prospective_id === params.prospective_id
    );
    if (existing) {
      return {
        duplicate: true,
        record: existing,
        subjectName: resolveAttendanceName(db, existing),
        subjectCategory: resolveAttendanceCategory(db, existing),
      };
    }
  }

  const record: AttendanceRecord = {
    id: crypto.randomUUID(),
    event_id: params.event_id,
    member_id: params.member_id ?? null,
    prospective_id: params.prospective_id ?? null,
    guest_name: params.guest_name?.trim() || null,
    check_in_method: params.check_in_method,
    idempotency_key: params.idempotency_key,
    checked_in_by: params.checked_in_by ?? null,
    checked_in_at: new Date().toISOString(),
  };

  db.event_attendance.unshift(record);
  writeDb(db);

  return {
    duplicate: false,
    record,
    subjectName: resolveAttendanceName(db, record),
    subjectCategory: resolveAttendanceCategory(db, record),
  };
}

function resolveAttendanceName(
  db: DatabaseSchema,
  rec: AttendanceRecord
): string {
  if (rec.member_id) {
    return (
      db.members.find((m) => m.id === rec.member_id)?.full_name ?? "Club Member"
    );
  }
  if (rec.prospective_id) {
    return (
      db.prospective_applications.find((p) => p.id === rec.prospective_id)
        ?.full_name ?? "Prospective Applicant"
    );
  }
  return rec.guest_name || "Guest";
}

function resolveAttendanceCategory(
  db: DatabaseSchema,
  rec: AttendanceRecord
): string {
  if (rec.member_id) {
    const m = db.members.find((mem) => mem.id === rec.member_id);
    return m ? `${m.role} • ${m.avenue ?? "General"}` : "Member";
  }
  if (rec.prospective_id) {
    const count = db.event_attendance.filter(
      (a) => a.prospective_id === rec.prospective_id
    ).length;
    return `Prospective Applicant (Orientation Score: ${count})`;
  }
  return "Guest / Visiting Rotaractor";
}

// ---------------------------------------------------------------------------
// District Citations, Evidence Vault & Automated Deadline Reminders
// ---------------------------------------------------------------------------

export interface EnrichedCitation extends Citation {
  assignedDirectorName: string | null;
  assignedDirectorEmail: string | null;
  linkedEvents: Array<{
    id: string;
    title: string;
    start_time: string;
    attendanceCount: number;
  }>;
  evidenceItems: CitationEvidence[];
  daysUntilDeadline: number;
  alertWindow: "OVERDUE" | "48H" | "7D" | "14D" | "OK";
}

export function listEnrichedCitations(nowMs = Date.now()): EnrichedCitation[] {
  const db = readDb();
  return db.citations.map((cit) => {
    const director = cit.assigned_director_id
      ? db.members.find((m) => m.id === cit.assigned_director_id)
      : null;

    const linkedEvents = cit.linked_event_ids
      .map((eid) => {
        const ev = db.events.find((e) => e.id === eid);
        if (!ev) return null;
        const attendanceCount = db.event_attendance.filter(
          (a) => a.event_id === eid
        ).length;
        return {
          id: ev.id,
          title: ev.title,
          start_time: ev.start_time,
          attendanceCount,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const evidenceItems = db.citation_evidence.filter(
      (evd) => evd.citation_id === cit.id
    );

    const deadlineMs = new Date(`${cit.deadline}T23:59:59Z`).getTime();
    const daysUntilDeadline = Math.ceil((deadlineMs - nowMs) / 86_400_000);
    const isCompleted =
      cit.status === "SUBMITTED" || cit.status === "VERIFIED";

    let alertWindow: EnrichedCitation["alertWindow"] = "OK";
    if (!isCompleted) {
      if (daysUntilDeadline < 0) alertWindow = "OVERDUE";
      else if (daysUntilDeadline <= 2) alertWindow = "48H";
      else if (daysUntilDeadline <= 7) alertWindow = "7D";
      else if (daysUntilDeadline <= 14) alertWindow = "14D";
    }

    return {
      ...cit,
      assignedDirectorName: director?.full_name ?? null,
      assignedDirectorEmail: director?.email ?? null,
      linkedEvents,
      evidenceItems,
      daysUntilDeadline,
      alertWindow,
    };
  });
}

export function updateCitationRecord(
  id: string,
  patch: {
    status?: CitationStatus;
    assigned_director_id?: string | null;
    linked_event_ids?: string[];
  },
  actor: Pick<Member, "id" | "full_name">
): Citation | null {
  const db = readDb();
  const idx = db.citations.findIndex((c) => c.id === id);
  if (idx === -1) return null;

  const prevStatus = db.citations[idx].status;
  db.citations[idx] = {
    ...db.citations[idx],
    ...patch,
    updated_at: new Date().toISOString(),
  };

  appendAudit(db, actor, "UPDATE_CITATION", "citations", id, {
    criterion_code: db.citations[idx].criterion_code,
    from_status: prevStatus,
    to_status: db.citations[idx].status,
  });
  writeDb(db);
  return db.citations[idx];
}

export function addCitationEvidence(
  input: {
    citation_id: string;
    title: string;
    evidence_type: CitationEvidence["evidence_type"];
    file_url: string;
  },
  actor: Pick<Member, "id" | "full_name">
): CitationEvidence | null {
  const db = readDb();
  const citIdx = db.citations.findIndex((c) => c.id === input.citation_id);
  if (citIdx === -1) return null;

  const item: CitationEvidence = {
    id: crypto.randomUUID(),
    citation_id: input.citation_id,
    title: input.title,
    evidence_type: input.evidence_type,
    file_url: input.file_url,
    uploaded_by: actor.id,
    uploaded_at: new Date().toISOString(),
  };
  db.citation_evidence.unshift(item);

  if (
    db.citations[citIdx].status === "NOT_STARTED" ||
    db.citations[citIdx].status === "IN_PROGRESS"
  ) {
    db.citations[citIdx].status = "EVIDENCE_UPLOADED";
    db.citations[citIdx].updated_at = new Date().toISOString();
  }

  appendAudit(db, actor, "UPLOAD_CITATION_EVIDENCE", "citation_evidence", item.id, {
    citation_id: input.citation_id,
    title: input.title,
  });
  writeDb(db);
  return item;
}

export function runCitationDeadlineSweep(nowMs = Date.now()) {
  const db = readDb();
  const enriched = listEnrichedCitations(nowMs);
  const dispatched: Array<{
    criterion_code: string;
    recipient_email: string;
    window_label: "14D" | "7D" | "48H";
  }> = [];

  for (const cit of enriched) {
    if (
      (cit.alertWindow === "14D" ||
        cit.alertWindow === "7D" ||
        cit.alertWindow === "48H") &&
      cit.assignedDirectorEmail
    ) {
      const already = db.notification_log.some(
        (n) =>
          n.citation_id === cit.id &&
          n.recipient_email === cit.assignedDirectorEmail &&
          n.window_label === cit.alertWindow
      );
      if (!already) {
        db.notification_log.unshift({
          id: crypto.randomUUID(),
          citation_id: cit.id,
          recipient_email: cit.assignedDirectorEmail,
          window_label: cit.alertWindow,
          sent_at: new Date(nowMs).toISOString(),
        });
        dispatched.push({
          criterion_code: cit.criterion_code,
          recipient_email: cit.assignedDirectorEmail,
          window_label: cit.alertWindow,
        });
      }
    }
  }

  if (dispatched.length > 0) {
    writeDb(db);
  }
  return dispatched;
}

// ---------------------------------------------------------------------------
// Partner Inquiries & Audit Log
// ---------------------------------------------------------------------------

export function createPartnerInquiry(
  input: Omit<PartnerInquiry, "id" | "status" | "created_at">
): PartnerInquiry {
  const db = readDb();
  const item: PartnerInquiry = {
    ...input,
    id: crypto.randomUUID(),
    status: "NEW",
    created_at: new Date().toISOString(),
  };
  db.partner_inquiries.unshift(item);
  writeDb(db);
  return item;
}

export function listPartnerInquiries(): PartnerInquiry[] {
  return readDb().partner_inquiries;
}

export function listAuditLog(limit = 50): AuditLogEntry[] {
  return readDb().audit_log.slice(0, limit);
}
