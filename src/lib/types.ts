export type MemberRole =
  | "MEMBER"
  | "SAA"
  | "DIRECTOR"
  | "MEMBERSHIP_DIRECTOR"
  | "TREASURER"
  | "SECRETARY"
  | "VP"
  | "PRESIDENT"
  | "SUPER_ADMIN";

export type MemberStatus = "ACTIVE" | "INACTIVE" | "ALUMNI";

export const CLUB_AVENUES = [
  "Community Service",
  "Professional Development",
  "Club Service",
  "International Service",
  "Public Relations",
  "Sports & Recreation",
] as const;

export type ClubAvenue = (typeof CLUB_AVENUES)[number];

export const APPLICATION_STAGES = [
  "APPLIED",
  "INTERVIEW_SCHEDULED",
  "ORIENTATION",
  "APPROVED",
  "REJECTED",
] as const;

export type ApplicationStage = (typeof APPLICATION_STAGES)[number];

export type EventType =
  | "GENERAL_MEETING"
  | "PROJECT"
  | "FELLOWSHIP"
  | "DISTRICT_EVENT";

export type CheckInMethod =
  | "QR_MEMBER_PASS"
  | "QR_EVENT_SCAN"
  | "MANUAL_ADMIN";

export const CITATION_STATUSES = [
  "NOT_STARTED",
  "IN_PROGRESS",
  "EVIDENCE_UPLOADED",
  "SUBMITTED",
  "VERIFIED",
] as const;

export type CitationStatus = (typeof CITATION_STATUSES)[number];

export interface SiteSettings {
  club_name: string;
  district_code: string;
  sponsor_club: string;
  charter_date: string;
  ri_year: string;
  ri_theme: string;
  hero_subtitle: string;
  president_email: string;
  secretary_email: string;
  membership_email: string;
  rejected_retention_months: number;
  social_links: {
    instagram?: string;
    facebook?: string;
    linkedin?: string;
    tiktok?: string;
    youtube?: string;
  };
  updated_by?: string;
  updated_at: string;
}

export interface Member {
  id: string;
  ri_id: string | null;
  full_name: string;
  email: string;
  phone: string;
  role: MemberRole;
  avenue: ClubAvenue | null;
  qr_token: string;
  status: MemberStatus;
  bio?: string;
  avatar_url?: string;
  joined_at: string;
}

export interface BoardTerm {
  id: string;
  ri_year: string;
  member_id: string | null;
  member_name: string;
  title: string;
  category: "EXEC" | "DIRECTOR" | "PAST_PRESIDENT";
  avenue: ClubAvenue | null;
  email?: string;
  photo_url?: string;
  sort_order: number;
}

export interface ProspectiveApplication {
  id: string;
  reference_code: string;
  full_name: string;
  email: string;
  phone: string;
  date_of_birth?: string;
  nic_passport?: string;
  occupation_or_university: string;
  preferred_avenues: ClubAvenue[];
  skills: string[];
  motivation_statement: string;
  cv_url?: string;
  photo_url?: string;
  referral_member_id?: string | null;
  stage: ApplicationStage;
  interview_at?: string | null;
  reviewer_notes?: string;
  email_verified_at?: string | null;
  inducted_member_id?: string | null;
  submitted_at: string;
  updated_at: string;
}

export interface ClubEvent {
  id: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  avenue: ClubAvenue;
  event_type: EventType;
  start_time: string;
  end_time: string;
  venue: string;
  banner_url?: string;
  is_public: boolean;
  is_flagship: boolean;
  impact_stats: Record<string, string | number>;
  gallery_urls: string[];
  partner_logos: string[];
  checkin_secret: string;
  created_by?: string | null;
  created_at: string;
}

export type PublicClubEvent = Omit<ClubEvent, "checkin_secret">;

export interface EventRSVP {
  id: string;
  event_id: string;
  full_name: string;
  email: string;
  phone?: string;
  attendee_type: "MEMBER" | "PROSPECTIVE" | "VISITING_ROTARACTOR" | "GUEST";
  club_or_org?: string;
  created_at: string;
}

export interface AttendanceRecord {
  id: string;
  event_id: string;
  member_id: string | null;
  prospective_id: string | null;
  guest_name: string | null;
  check_in_method: CheckInMethod;
  idempotency_key?: string;
  checked_in_by: string | null;
  checked_in_at: string;
}

export interface CitationEvidence {
  id: string;
  citation_id: string;
  title: string;
  evidence_type: "DOCUMENT" | "IMAGE" | "PR_LINK" | "ATTENDANCE_SHEET" | "MINUTES";
  file_url: string;
  uploaded_by: string | null;
  uploaded_at: string;
}

export interface Citation {
  id: string;
  ri_year: string;
  quarter: "Q1" | "Q2" | "Q3" | "Q4";
  category: string;
  criterion_code: string;
  title: string;
  description: string;
  owner_avenue: ClubAvenue | null;
  assigned_director_id: string | null;
  deadline: string;
  status: CitationStatus;
  linked_event_ids: string[];
  updated_at: string;
}

export interface PartnerInquiry {
  id: string;
  organization_name: string;
  contact_name: string;
  email: string;
  phone?: string;
  inquiry_type: "SPONSORSHIP" | "TWIN_CLUB" | "COMMUNITY_PROJECT" | "GENERAL";
  message: string;
  status: "NEW" | "IN_DISCUSSION" | "CLOSED";
  created_at: string;
}

export interface NotificationLogEntry {
  id: string;
  citation_id: string;
  recipient_email: string;
  window_label: "14D" | "7D" | "48H";
  sent_at: string;
}

export interface AuditLogEntry {
  id: string;
  actor_member_id: string | null;
  actor_name: string;
  action: string;
  entity_type: string;
  entity_id: string;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface DatabaseSchema {
  site_settings: SiteSettings;
  members: Member[];
  board_terms: BoardTerm[];
  prospective_applications: ProspectiveApplication[];
  events: ClubEvent[];
  rsvps: EventRSVP[];
  event_attendance: AttendanceRecord[];
  citations: Citation[];
  citation_evidence: CitationEvidence[];
  partner_inquiries: PartnerInquiry[];
  notification_log: NotificationLogEntry[];
  audit_log: AuditLogEntry[];
}
