import { pgTable, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const programConfigTable = pgTable("program_config", {
  id: text("id").primaryKey().default("main"),
  programName: text("program_name").notNull().default("Campus Summer of Code"),
  tagline: text("tagline").notNull().default("Open Source Experience for Everyone"),
  startDate: text("start_date").notNull().default("2026-06-01"),
  endDate: text("end_date").notNull().default("2026-09-30"),
  applicationDeadline: text("application_deadline").notNull().default("2026-05-25"),
  isActive: boolean("is_active").notNull().default(true),
  maxApplicationsPerStudent: integer("max_applications_per_student").notNull().default(3),
  pointsPerMergedPR: integer("points_per_merged_pr").notNull().default(50),
  bonusPointsForFirstContribution: integer("bonus_points_for_first_contribution").notNull().default(25),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertProgramConfigSchema = createInsertSchema(programConfigTable).omit({ createdAt: true, updatedAt: true });
export type InsertProgramConfig = z.infer<typeof insertProgramConfigSchema>;
export type ProgramConfig = typeof programConfigTable.$inferSelect;
