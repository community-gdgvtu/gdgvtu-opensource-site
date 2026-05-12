import { pgTable, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const contributionsTable = pgTable("contributions", {
  id: text("id").primaryKey(),
  studentId: text("student_id").notNull(),
  projectId: text("project_id").notNull(),
  prUrl: text("pr_url").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  status: text("status").notNull().default("pending"), // pending | approved | rejected
  pointsAwarded: integer("points_awarded"),
  reviewNote: text("review_note"),
  prMerged: boolean("pr_merged").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertContributionSchema = createInsertSchema(contributionsTable).omit({ createdAt: true, updatedAt: true });
export type InsertContribution = z.infer<typeof insertContributionSchema>;
export type Contribution = typeof contributionsTable.$inferSelect;
