import { describe, expect, it } from "vitest";
import {
  generateVenueQrPayload,
  signMemberPassJwt,
  verifyMemberPassJwt,
  verifyVenueQrPayload,
} from "@/lib/qr-crypto";
import {
  canManageEvent,
  canManageRetention,
  canVerifyCitation,
} from "@/lib/rbac";
import { joinApplicationSchema } from "@/lib/validators";

describe("Cryptographic QR Attendance Engine", () => {
  it("signs and verifies a 5-minute Member Digital Pass JWT", async () => {
    const { token } = await signMemberPassJwt({
      memberId: "mem-pres-01",
      qrToken: "6a30f68a-1b42-4c9a-9f88-110022334401",
      fullName: "Venuja Wickramasena",
      role: "PRESIDENT",
    });

    expect(token.startsWith("RACCC_PASS:")).toBe(true);
    const decoded = await verifyMemberPassJwt(token);
    expect(decoded).not.toBeNull();
    expect(decoded?.memberId).toBe("mem-pres-01");
    expect(decoded?.qrToken).toBe("6a30f68a-1b42-4c9a-9f88-110022334401");
  });

  it("rejects tampered or expired Member Pass JWTs", async () => {
    const { token } = await signMemberPassJwt(
      {
        memberId: "mem-pres-01",
        qrToken: "token-1",
        fullName: "Test Member",
        role: "MEMBER",
      },
      -10
    );

    expect(await verifyMemberPassJwt(token)).toBeNull();
    expect(await verifyMemberPassJwt(`${token}tampered`)).toBeNull();
  });

  it("validates rotating 60s HMAC venue QRs with +-1 bucket tolerance and rejects stale/forged QRs", () => {
    const secret = "event_secret_citadel_2026";
    const baseNow = 1_765_000_000_000;
    const { qrPayload } = generateVenueQrPayload(
      "evt-gm09-04",
      secret,
      baseNow
    );

    const lookup = (id: string) => (id === "evt-gm09-04" ? secret : null);

    // Valid within current minute and +45s
    expect(verifyVenueQrPayload(qrPayload, lookup, baseNow + 45_000).valid).toBe(
      true
    );

    // Rejected after 3 minutes (anti-screenshot sharing)
    const expired = verifyVenueQrPayload(qrPayload, lookup, baseNow + 185_000);
    expect(expired.valid).toBe(false);

    // Rejected if signature is forged
    const forged = `${qrPayload.slice(0, -4)}ffff`;
    expect(verifyVenueQrPayload(forged, lookup, baseNow).valid).toBe(false);
  });
});

describe("Governance RBAC & Data Retention Permissions", () => {
  it("restricts applicant data-retention rules strictly to President, Secretary, and Membership Director", () => {
    expect(canManageRetention("PRESIDENT")).toBe(true);
    expect(canManageRetention("SECRETARY")).toBe(true);
    expect(canManageRetention("MEMBERSHIP_DIRECTOR")).toBe(true);

    expect(canManageRetention("VP")).toBe(false);
    expect(canManageRetention("TREASURER")).toBe(false);
    expect(canManageRetention("DIRECTOR")).toBe(false);
    expect(canManageRetention("SAA")).toBe(false);
    expect(canManageRetention("MEMBER")).toBe(false);
  });

  it("scopes Avenue Directors to their own avenue events and restricts final citation VERIFIED sign-off", () => {
    const csDirector = {
      role: "DIRECTOR" as const,
      avenue: "Community Service" as const,
    };
    expect(canManageEvent(csDirector, "Community Service")).toBe(true);
    expect(canManageEvent(csDirector, "International Service")).toBe(false);

    expect(canVerifyCitation("PRESIDENT")).toBe(true);
    expect(canVerifyCitation("SECRETARY")).toBe(true);
    expect(canVerifyCitation("DIRECTOR")).toBe(false);
  });
});

describe("Prospective Membership Validation", () => {
  it("enforces 1 to 2 preferred avenues on /join", () => {
    const valid = joinApplicationSchema.safeParse({
      full_name: "Test Applicant",
      email: "applicant@example.com",
      phone: "+94 77 123 4567",
      occupation_or_university: "University of Colombo",
      preferred_avenues: ["Community Service", "Public Relations"],
      skills: ["Graphic Design"],
      motivation_statement:
        "Excited to volunteer and develop leadership skills with Colombo Citadel.",
    });
    expect(valid.success).toBe(true);

    const tooManyAvenues = joinApplicationSchema.safeParse({
      full_name: "Test Applicant",
      email: "applicant@example.com",
      phone: "+94 77 123 4567",
      occupation_or_university: "University of Colombo",
      preferred_avenues: [
        "Community Service",
        "Public Relations",
        "Club Service",
      ],
      motivation_statement:
        "Excited to volunteer and develop leadership skills with Colombo Citadel.",
    });
    expect(tooManyAvenues.success).toBe(false);
  });
});
