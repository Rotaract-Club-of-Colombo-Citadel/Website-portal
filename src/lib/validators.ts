import { z } from "zod";
import { APPLICATION_STAGES, CITATION_STATUSES, CLUB_AVENUES } from "./types";

export const joinApplicationSchema = z.object({
  full_name: z.string().trim().min(2, "Please enter your full name").max(150),
  email: z.string().trim().email("Please enter a valid email address").max(150),
  phone: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone or WhatsApp number")
    .max(30),
  occupation_or_university: z
    .string()
    .trim()
    .min(2, "Please specify your university or workplace")
    .max(150),
  preferred_avenues: z
    .array(z.enum(CLUB_AVENUES))
    .min(1, "Select at least 1 preferred avenue")
    .max(2, "Select up to 2 preferred avenues"),
  skills: z.array(z.string().trim().max(50)).max(10).default([]),
  motivation_statement: z
    .string()
    .trim()
    .min(20, "Tell us briefly (at least 20 characters) why you want to join")
    .max(1500),
  referral_member_id: z.string().optional().nullable(),
  website_honeypot: z.string().max(0).optional().default(""),
});

export const orientationDetailsSchema = z.object({
  email: z.string().trim().email(),
  reference_code: z.string().trim().min(6).max(20),
  date_of_birth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format"),
  nic_passport: z.string().trim().min(5, "Enter valid NIC or Passport").max(50),
  cv_url: z.string().trim().url("Provide a valid link or leave blank").optional().or(z.literal("")),
  photo_url: z.string().trim().url("Provide a valid link or leave blank").optional().or(z.literal("")),
});

export const statusLookupSchema = z.object({
  email: z.string().trim().email("Enter the email used on your application"),
  reference_code: z.string().trim().min(4, "Enter your reference code").max(20),
});

export const pipelineUpdateSchema = z.object({
  id: z.string().min(1),
  stage: z.enum(APPLICATION_STAGES).optional(),
  reviewer_notes: z.string().max(2000).optional(),
  interview_at: z.string().nullable().optional(),
});

export const eventCreateSchema = z.object({
  title: z.string().trim().min(3).max(200),
  summary: z.string().trim().min(10).max(320),
  description: z.string().trim().min(10).max(5000),
  avenue: z.enum(CLUB_AVENUES),
  event_type: z.enum([
    "GENERAL_MEETING",
    "PROJECT",
    "FELLOWSHIP",
    "DISTRICT_EVENT",
  ]),
  start_time: z.string().min(10),
  end_time: z.string().min(10),
  venue: z.string().trim().min(2).max(200),
  is_public: z.boolean().default(true),
  is_flagship: z.boolean().default(false),
  impact_stats: z.record(z.union([z.string(), z.number()])).default({}),
});

export const rsvpSchema = z.object({
  event_id: z.string().min(1),
  full_name: z.string().trim().min(2).max(150),
  email: z.string().trim().email().max(150),
  phone: z.string().trim().max(30).optional().default(""),
  attendee_type: z.enum([
    "MEMBER",
    "PROSPECTIVE",
    "VISITING_ROTARACTOR",
    "GUEST",
  ]),
  club_or_org: z.string().trim().max(150).optional().default(""),
});

export const scanAttendanceSchema = z.object({
  event_id: z.string().min(1),
  mode: z.enum(["QR_MEMBER_PASS", "MANUAL_MEMBER", "MANUAL_PROSPECTIVE", "MANUAL_GUEST"]),
  qr_text: z.string().optional(),
  member_id: z.string().optional(),
  prospective_id: z.string().optional(),
  guest_name: z.string().trim().max(150).optional(),
  idempotency_key: z.string().max(100).optional(),
});

export const selfScanSchema = z.object({
  qr_payload: z.string().min(10),
});

export const citationUpdateSchema = z.object({
  id: z.string().min(1),
  status: z.enum(CITATION_STATUSES).optional(),
  assigned_director_id: z.string().nullable().optional(),
  linked_event_ids: z.array(z.string()).optional(),
});

export const citationEvidenceSchema = z.object({
  citation_id: z.string().min(1),
  title: z.string().trim().min(2).max(200),
  evidence_type: z.enum([
    "DOCUMENT",
    "IMAGE",
    "PR_LINK",
    "ATTENDANCE_SHEET",
    "MINUTES",
  ]),
  file_url: z.string().trim().min(3).max(1000),
});

export const partnerInquirySchema = z.object({
  organization_name: z.string().trim().min(2).max(150),
  contact_name: z.string().trim().min(2).max(150),
  email: z.string().trim().email().max(150),
  phone: z.string().trim().max(30).optional().default(""),
  inquiry_type: z.enum([
    "SPONSORSHIP",
    "TWIN_CLUB",
    "COMMUNITY_PROJECT",
    "GENERAL",
  ]),
  message: z.string().trim().min(15).max(3000),
});

export const siteSettingsUpdateSchema = z.object({
  ri_year: z.string().trim().min(4).max(15).optional(),
  ri_theme: z.string().trim().min(2).max(150).optional(),
  hero_subtitle: z.string().trim().min(10).max(500).optional(),
  sponsor_club: z.string().trim().min(2).max(150).optional(),
  president_email: z.string().trim().email().optional(),
  secretary_email: z.string().trim().email().optional(),
  membership_email: z.string().trim().email().optional(),
  rejected_retention_months: z.number().int().min(1).max(36).optional(),
});
