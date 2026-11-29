import type { PermissionKey } from "@/lib/auth/permissions";

export const CONTENT_STATUSES = [
  "draft",
  "submitted",
  "in_review",
  "revision_required",
  "approved",
  "scheduled",
  "published",
  "archived",
] as const;

export type ContentStatusValue = (typeof CONTENT_STATUSES)[number];

export interface StatusDisplayMeta {
  label: string;
  tone: "neutral" | "info" | "warning" | "success" | "danger";
}

export const CONTENT_STATUS_META: Record<ContentStatusValue, StatusDisplayMeta> = {
  draft: { label: "Draft", tone: "neutral" },
  submitted: { label: "Menunggu Pemeriksaan", tone: "info" },
  in_review: { label: "Sedang Ditinjau", tone: "info" },
  revision_required: { label: "Perlu Revisi", tone: "warning" },
  approved: { label: "Disetujui", tone: "success" },
  scheduled: { label: "Terjadwal", tone: "info" },
  published: { label: "Terbit", tone: "success" },
  archived: { label: "Diarsipkan", tone: "neutral" },
};

export interface TransitionRule {
  from: readonly ContentStatusValue[];
  to: ContentStatusValue;
  requiredPermissions: readonly PermissionKey[];
  actionLabel: string;
}

/**
 * Backend-enforced editorial workflow state machine:
 * - Contributor: draft/revision_required -> submitted
 * - Editor / Admin: submitted -> in_review -> revision_required | approved
 * - Admin / Super Admin: approved/scheduled -> scheduled | published -> archived
 */
export function buildContentTransitions(modulePrefix: "news" | "pages" | "announcements" | "events"): TransitionRule[] {
  const submitPerm: PermissionKey =
    modulePrefix === "news"
      ? "news.submit"
      : modulePrefix === "pages"
        ? "pages.edit"
        : modulePrefix === "announcements"
          ? "announcements.create"
          : "events.create";

  const reviewPerm: PermissionKey =
    modulePrefix === "news"
      ? "news.review"
      : modulePrefix === "pages"
        ? "pages.review"
        : modulePrefix === "announcements"
          ? "announcements.review"
          : "events.review";

  const publishPerm: PermissionKey =
    modulePrefix === "news"
      ? "news.publish"
      : modulePrefix === "pages"
        ? "pages.publish"
        : modulePrefix === "announcements"
          ? "announcements.publish"
          : "events.publish";

  return [
    {
      from: ["draft", "revision_required"],
      to: "submitted",
      requiredPermissions: [submitPerm],
      actionLabel: "Kirim untuk Pemeriksaan",
    },
    {
      from: ["submitted"],
      to: "in_review",
      requiredPermissions: [reviewPerm],
      actionLabel: "Mulai Peninjauan",
    },
    {
      from: ["submitted", "in_review"],
      to: "revision_required",
      requiredPermissions: [reviewPerm],
      actionLabel: "Kembalikan untuk Revisi",
    },
    {
      from: ["submitted", "in_review"],
      to: "approved",
      requiredPermissions: [reviewPerm],
      actionLabel: "Setujui Konten",
    },
    {
      from: ["approved", "scheduled"],
      to: "scheduled",
      requiredPermissions: [publishPerm],
      actionLabel: "Jadwalkan Publikasi",
    },
    {
      from: ["approved", "scheduled", "archived"],
      to: "published",
      requiredPermissions: [publishPerm],
      actionLabel: "Terbitkan Sekarang",
    },
    {
      from: ["published", "approved", "scheduled"],
      to: "archived",
      requiredPermissions: [publishPerm],
      actionLabel: "Arsipkan",
    },
    {
      from: ["archived", "revision_required", "submitted"],
      to: "draft",
      requiredPermissions: [submitPerm, reviewPerm, publishPerm],
      actionLabel: "Kembalikan ke Draft",
    },
  ];
}

export function validateStatusTransition(params: {
  module: "news" | "pages" | "announcements" | "events";
  from: ContentStatusValue;
  to: ContentStatusValue;
  userPermissions: readonly string[];
}): { allowed: true } | { allowed: false; reason: string } {
  const { module, from, to, userPermissions } = params;

  if (from === to) {
    return { allowed: true };
  }

  const rules = buildContentTransitions(module);
  const matchingRule = rules.find(
    (rule) => rule.from.includes(from) && rule.to === to,
  );

  if (!matchingRule) {
    return {
      allowed: false,
      reason: `Transisi status dari "${CONTENT_STATUS_META[from].label}" ke "${CONTENT_STATUS_META[to].label}" tidak diizinkan oleh workflow.`,
    };
  }

  const hasRequired = matchingRule.requiredPermissions.some((perm) =>
    userPermissions.includes(perm),
  );

  if (!hasRequired) {
    return {
      allowed: false,
      reason: `Anda tidak memiliki izin untuk mengubah status ke "${CONTENT_STATUS_META[to].label}".`,
    };
  }

  return { allowed: true };
}

export function getAvailableTransitions(
  module: "news" | "pages" | "announcements" | "events",
  currentStatus: ContentStatusValue,
  userPermissions: readonly string[],
): Array<{ to: ContentStatusValue; label: string }> {
  const rules = buildContentTransitions(module);
  return rules
    .filter(
      (rule) =>
        rule.from.includes(currentStatus) &&
        rule.requiredPermissions.some((p) => userPermissions.includes(p)),
    )
    .map((rule) => ({
      to: rule.to,
      label: rule.actionLabel,
    }));
}
