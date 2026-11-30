import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

export const schoolEntitiesRepository = {
  // Teachers
  listTeachers() {
    return prisma.teacherProfile.findMany({
      orderBy: [{ category: "asc" }, { sortOrder: "asc" }, { fullName: "asc" }],
      include: { photoMedia: { select: { id: true, altText: true } } },
    });
  },
  findTeacherById(id: string) {
    return prisma.teacherProfile.findUnique({ where: { id } });
  },
  createTeacher(data: Prisma.TeacherProfileUncheckedCreateInput) {
    return prisma.teacherProfile.create({ data });
  },
  updateTeacher(id: string, data: Prisma.TeacherProfileUncheckedUpdateInput) {
    return prisma.teacherProfile.update({ where: { id }, data });
  },
  deleteTeacher(id: string) {
    return prisma.teacherProfile.delete({ where: { id } });
  },

  // Programs
  listPrograms() {
    return prisma.program.findMany({
      orderBy: { updatedAt: "desc" },
      include: { coverMedia: { select: { id: true, altText: true } } },
    });
  },
  findProgramBySlug(slug: string) {
    return prisma.program.findUnique({ where: { slug }, select: { id: true } });
  },
  findProgramById(id: string) {
    return prisma.program.findUnique({ where: { id } });
  },
  createProgram(data: Prisma.ProgramUncheckedCreateInput) {
    return prisma.program.create({ data });
  },
  updateProgram(id: string, data: Prisma.ProgramUncheckedUpdateInput) {
    return prisma.program.update({ where: { id }, data });
  },
  deleteProgram(id: string) {
    return prisma.program.delete({ where: { id } });
  },

  // Extracurriculars
  listExtracurriculars() {
    return prisma.extracurricular.findMany({
      orderBy: { name: "asc" },
      include: { coverMedia: { select: { id: true, altText: true } } },
    });
  },
  findExtracurricularBySlug(slug: string) {
    return prisma.extracurricular.findUnique({ where: { slug }, select: { id: true } });
  },
  findExtracurricularById(id: string) {
    return prisma.extracurricular.findUnique({ where: { id } });
  },
  createExtracurricular(data: Prisma.ExtracurricularUncheckedCreateInput) {
    return prisma.extracurricular.create({ data });
  },
  updateExtracurricular(id: string, data: Prisma.ExtracurricularUncheckedUpdateInput) {
    return prisma.extracurricular.update({ where: { id }, data });
  },
  deleteExtracurricular(id: string) {
    return prisma.extracurricular.delete({ where: { id } });
  },

  // Achievements
  listAchievements() {
    return prisma.achievement.findMany({
      orderBy: [{ year: "desc" }, { updatedAt: "desc" }],
      include: { media: { select: { id: true, altText: true } } },
    });
  },
  findAchievementBySlug(slug: string) {
    return prisma.achievement.findUnique({ where: { slug }, select: { id: true } });
  },
  findAchievementById(id: string) {
    return prisma.achievement.findUnique({ where: { id } });
  },
  createAchievement(data: Prisma.AchievementUncheckedCreateInput) {
    return prisma.achievement.create({ data });
  },
  updateAchievement(id: string, data: Prisma.AchievementUncheckedUpdateInput) {
    return prisma.achievement.update({ where: { id }, data });
  },
  deleteAchievement(id: string) {
    return prisma.achievement.delete({ where: { id } });
  },

  // FAQs
  listFaqs() {
    return prisma.faq.findMany({
      orderBy: [{ category: "asc" }, { sortOrder: "asc" }],
    });
  },
  findFaqById(id: string) {
    return prisma.faq.findUnique({ where: { id } });
  },
  createFaq(data: Prisma.FaqUncheckedCreateInput) {
    return prisma.faq.create({ data });
  },
  updateFaq(id: string, data: Prisma.FaqUncheckedUpdateInput) {
    return prisma.faq.update({ where: { id }, data });
  },
  deleteFaq(id: string) {
    return prisma.faq.delete({ where: { id } });
  },
};
