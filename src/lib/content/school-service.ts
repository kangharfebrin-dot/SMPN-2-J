import { prisma } from "@/lib/db/prisma";
import {
  CANONICAL_SCHOOL_PROFILE,
  SchoolProfileSchema,
  type SchoolProfileConfig,
} from "@/lib/content/canonical-school";
import { Prisma } from "@prisma/client";

const SCHOOL_SETTING_KEY = "school_profile";

export async function getSchoolProfile(): Promise<SchoolProfileConfig> {
  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { key: SCHOOL_SETTING_KEY },
    });
    if (!setting) {
      return CANONICAL_SCHOOL_PROFILE;
    }

    const parsed = SchoolProfileSchema.safeParse(setting.data);
    if (!parsed.success) {
      return CANONICAL_SCHOOL_PROFILE;
    }
    return parsed.data;
  } catch {
    return CANONICAL_SCHOOL_PROFILE;
  }
}

export async function saveSchoolProfile(
  profile: SchoolProfileConfig,
  updatedById: string,
): Promise<SchoolProfileConfig> {
  const validated = SchoolProfileSchema.parse(profile);

  await prisma.siteSetting.upsert({
    where: { key: SCHOOL_SETTING_KEY },
    create: {
      key: SCHOOL_SETTING_KEY,
      data: validated as unknown as Prisma.InputJsonValue,
      updatedById,
    },
    update: {
      data: validated as unknown as Prisma.InputJsonValue,
      updatedById,
    },
  });

  return validated;
}

export function formatSchoolFullAddress(profile: SchoolProfileConfig): string {
  const a = profile.address;
  const parts = [
    a.street,
    `Desa ${a.village}`,
    `Kec. ${a.district}`,
    `Kab. ${a.regency}`,
    a.province,
    a.postalCode ? a.postalCode : null,
  ].filter(Boolean);
  return parts.join(", ");
}

export function getPublishedEmail(profile: SchoolProfileConfig): string | null {
  if (!profile.contact.email || !profile.contact.emailPublicationApproved) {
    return null;
  }
  return profile.contact.email;
}

export function getGoogleMapsCoordinateUrl(profile: SchoolProfileConfig): string {
  if (profile.location.mapLink) return profile.location.mapLink;
  return `https://www.openstreetmap.org/?mlat=${profile.location.latitude}&mlon=${profile.location.longitude}#map=16/${profile.location.latitude}/${profile.location.longitude}`;
}
