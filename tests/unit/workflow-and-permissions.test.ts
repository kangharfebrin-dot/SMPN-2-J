import { describe, expect, it } from "vitest";
import { DEFAULT_ROLES } from "@/lib/auth/permissions";
import { validateStatusTransition } from "@/lib/workflow/content-status";
import { isAnnouncementActive, isAnnouncementExpiringSoon } from "@/lib/utils/date";
import { toSlug } from "@/lib/utils/slug";
import {
  CANONICAL_SCHOOL_PROFILE,
  evaluateSchoolDataReadiness,
} from "@/lib/content/canonical-school";

describe("RBAC & Editorial Workflow State Machine", () => {
  const contributorPerms = DEFAULT_ROLES.contributor.permissions;
  const editorPerms = DEFAULT_ROLES.editor.permissions;
  const adminPerms = DEFAULT_ROLES.school_admin.permissions;

  it("allows contributor to submit draft but forbids direct approval or publication", () => {
    expect(
      validateStatusTransition({
        module: "news",
        from: "draft",
        to: "submitted",
        userPermissions: contributorPerms,
      }),
    ).toEqual({ allowed: true });

    const approveAttempt = validateStatusTransition({
      module: "news",
      from: "submitted",
      to: "approved",
      userPermissions: contributorPerms,
    });
    expect(approveAttempt.allowed).toBe(false);

    const publishAttempt = validateStatusTransition({
      module: "news",
      from: "approved",
      to: "published",
      userPermissions: contributorPerms,
    });
    expect(publishAttempt.allowed).toBe(false);
  });

  it("allows editor to review, request revision, and approve, but not publish directly", () => {
    expect(
      validateStatusTransition({
        module: "news",
        from: "submitted",
        to: "in_review",
        userPermissions: editorPerms,
      }).allowed,
    ).toBe(true);

    expect(
      validateStatusTransition({
        module: "news",
        from: "in_review",
        to: "revision_required",
        userPermissions: editorPerms,
      }).allowed,
    ).toBe(true);

    expect(
      validateStatusTransition({
        module: "news",
        from: "in_review",
        to: "approved",
        userPermissions: editorPerms,
      }).allowed,
    ).toBe(true);

    expect(
      validateStatusTransition({
        module: "news",
        from: "approved",
        to: "published",
        userPermissions: editorPerms,
      }).allowed,
    ).toBe(false);
  });

  it("prevents skipping review steps directly from draft to published even for admins", () => {
    const skip = validateStatusTransition({
      module: "news",
      from: "draft",
      to: "published",
      userPermissions: adminPerms,
    });
    expect(skip.allowed).toBe(false);

    const validPublish = validateStatusTransition({
      module: "news",
      from: "approved",
      to: "published",
      userPermissions: adminPerms,
    });
    expect(validPublish.allowed).toBe(true);
  });
});

describe("Date, Expiration, and Slug Helpers", () => {
  it("filters expired and not-yet-started announcements accurately", () => {
    const now = new Date("2026-11-29T06:00:00.000Z");

    expect(
      isAnnouncementActive(
        {
          status: "published",
          startsAt: new Date("2026-11-28T00:00:00.000Z"),
          expiresAt: new Date("2026-12-05T00:00:00.000Z"),
        },
        now,
      ),
    ).toBe(true);

    expect(
      isAnnouncementActive(
        {
          status: "published",
          startsAt: null,
          expiresAt: new Date("2026-11-28T23:59:59.000Z"),
        },
        now,
      ),
    ).toBe(false);

    expect(
      isAnnouncementExpiringSoon(
        new Date("2026-12-02T00:00:00.000Z"),
        7,
        now,
      ),
    ).toBe(true);
  });

  it("normalizes Indonesian slugs cleanly", () => {
    expect(toSlug("Kegiatan Peringatan Hari Guru 2026!")).toBe(
      "kegiatan-peringatan-hari-guru-2026",
    );
    expect(toSlug("   ")).toBe("konten");
  });
});

describe("Canonical School Data Governance", () => {
  it("keeps unverified school facts null/false per docs/CONTENT.md", () => {
    expect(CANONICAL_SCHOOL_PROFILE.npsn).toBe("20308482");
    expect(CANONICAL_SCHOOL_PROFILE.contact.emailPublicationApproved).toBe(false);
    expect(CANONICAL_SCHOOL_PROFILE.leadership.principalName).toBeNull();
    expect(CANONICAL_SCHOOL_PROFILE.statistics.studentCount).toBeNull();

    const readiness = evaluateSchoolDataReadiness(CANONICAL_SCHOOL_PROFILE);
    expect(readiness.every((item) => item.completed === false)).toBe(true);
  });
});
